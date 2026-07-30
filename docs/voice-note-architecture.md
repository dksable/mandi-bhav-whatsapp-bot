# Voice Note Architecture

## Flow

```text
WhatsApp voice note
-> Meta webhook
-> parse audio media ID
-> WhatsAppMediaClient downloads media
-> temp file service writes random file in /tmp
-> audio validator checks MIME and size
-> ffmpeg normalizes to mono 16 kHz WAV
-> local Whisper provider transcribes
-> existing ConversationService parses text
-> existing mandi price flow fetches data.gov.in data
-> existing WhatsApp formatter creates text
-> WhatsAppMessageService sends text reply
-> temp files are deleted
```

Text-message handling remains unchanged. Voice support is controlled by
`VOICE_NOTES_ENABLED`.

## WhatsApp Media Download

`WhatsAppMediaClient` performs the Meta two-step media flow:

1. `GET /{mediaId}` with the WhatsApp bearer token.
2. Download the temporary media URL with the same bearer token.

The temporary media URL and access token are never logged. Downloads stream to a
temporary file and enforce `WHISPER_MAX_FILE_SIZE_MB`.

## Audio Conversion

Supported input MIME types:

- `audio/ogg`
- `audio/ogg; codecs=opus`
- `audio/opus`
- `audio/mpeg`
- `audio/mp4`
- `audio/aac`
- `audio/wav`
- `audio/x-wav`

Non-WAV audio is converted with ffmpeg to WAV, mono, 16 kHz. ffprobe is used
when available to detect duration and enforce `WHISPER_MAX_AUDIO_SECONDS`.

## Speech-To-Text

The production provider is `whisper_cpp`, executed with `spawn` and argument
arrays. No paid speech-to-text API is used.

The provider is replaceable through the `SpeechToTextProvider` interface. A
`mock` provider exists for development and tests only.

## Temporary Files

Temporary files are created under `VOICE_TEMP_DIR` with UUID filenames. Phone
numbers, message text, and media URLs are never used in filenames.

Files are deleted in `finally` blocks when `VOICE_DELETE_TEMP_FILES=true`.
Cleanup failures are logged but do not crash webhook processing.

## Security

- Webhook signature validation remains in the existing middleware.
- Media IDs are validated before download.
- Audio size and duration are limited.
- File paths are generated inside the configured temp directory.
- No raw audio bytes, tokens, media URLs, full phone numbers, or full
  transcriptions are logged by default.
- Whisper and ffmpeg are executed without shell command concatenation.
- Voice concurrency is limited in process.

## Render And Free Hosting Limits

Local Whisper is CPU and memory heavy. Render free services may be unreliable
for real-time transcription because of cold starts, limited CPU, and limited
memory. The repo keeps voice disabled by default for the existing Node Render
service.

For free/self-hosted voice support, use the provided Dockerfile on a host that
can run ffmpeg and whisper.cpp with the tiny multilingual model. The queue is
in-memory and resets when the process restarts.
