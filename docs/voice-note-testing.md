# Voice Note Testing

## Environment

For local mock testing:

```env
VOICE_NOTES_ENABLED=true
WHISPER_PROVIDER=mock
```

For local whisper.cpp testing:

```env
VOICE_NOTES_ENABLED=true
WHISPER_PROVIDER=whisper_cpp
WHISPER_BINARY_PATH=/app/whisper/whisper-cli
WHISPER_MODEL_PATH=/app/models/ggml-tiny.bin
WHISPER_LANGUAGE_MODE=auto
FFMPEG_BINARY_PATH=ffmpeg
FFPROBE_BINARY_PATH=ffprobe
```

## Readiness Check

```bash
npm run voice:check
```

The script verifies:

- ffmpeg availability
- Whisper binary availability
- Whisper model availability
- temp directory writability

It does not print secrets or local media URLs.

## Manual Audio Transcription

Create a local sample yourself; do not commit it:

```bash
mkdir -p samples
ffmpeg -f lavfi -i anullsrc=r=16000:cl=mono -t 2 samples/local-test.wav
npm run voice:transcribe -- ./samples/local-test.wav
```

With a real spoken sample, expected output shape:

```json
{
  "text": "इंदौर मंडी में गेहूं का भाव बताओ",
  "detectedLanguage": "hi",
  "provider": "whisper_cpp"
}
```

## WhatsApp Test Procedure

1. Set `VOICE_NOTES_ENABLED=true`.
2. Ensure `/health` reports `voice.enabled=true`.
3. Ensure `binaryAvailable`, `modelAvailable`, and `ffmpegAvailable` are true.
4. Send a voice note from the WhatsApp test number.
5. Check logs for masked sender, message ID, MIME type, durations, parser
   status, conversation status, and cleanup result.
6. Confirm the reply is text only.

## Common Errors

`VOICE_MEDIA_DOWNLOAD_FAILED`
: Meta media URL failed, expired, unauthorized, or media ID was invalid.

`VOICE_FILE_TOO_LARGE`
: Audio exceeded `WHISPER_MAX_FILE_SIZE_MB`.

`VOICE_DURATION_EXCEEDED`
: Audio exceeded `WHISPER_MAX_AUDIO_SECONDS`.

`VOICE_FORMAT_UNSUPPORTED`
: MIME type is not in the supported audio list.

`VOICE_CONVERSION_FAILED`
: ffmpeg could not convert the input.

`VOICE_TRANSCRIPTION_FAILED`
: whisper.cpp failed to execute successfully.

`WHISPER_MODEL_NOT_FOUND`
: The configured model file is missing or unreadable.

`VOICE_QUEUE_FULL`
: The in-process voice queue is full.

## Troubleshooting

ffmpeg:

```bash
ffmpeg -version
ffprobe -version
```

Whisper:

```bash
$WHISPER_BINARY_PATH --help
test -r "$WHISPER_MODEL_PATH"
```

Render:

- The regular Node Render service keeps voice disabled by default.
- Use Docker deployment for ffmpeg plus whisper.cpp.
- Expect cold starts and slow transcription on free CPU.
- Keep `VOICE_MAX_CONCURRENT_TRANSCRIPTIONS=1`.
- Keep `VOICE_MAX_QUEUE_SIZE` small.
