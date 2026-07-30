import type { VoiceErrorCategory } from '../types/voice.types.js';

const messageByCategory: Record<VoiceErrorCategory, string> = {
  VOICE_MEDIA_DOWNLOAD_FAILED: 'Voice media download failed',
  VOICE_FILE_TOO_LARGE: 'Voice file is too large',
  VOICE_DURATION_EXCEEDED: 'Voice note is too long',
  VOICE_FORMAT_UNSUPPORTED: 'Voice audio format is unsupported',
  VOICE_CONVERSION_FAILED: 'Voice audio conversion failed',
  VOICE_TRANSCRIPTION_FAILED: 'Voice transcription failed',
  VOICE_TRANSCRIPTION_EMPTY: 'Voice transcription was empty',
  VOICE_PROCESSING_TIMEOUT: 'Voice processing timed out',
  VOICE_QUEUE_FULL: 'Voice processing queue is full',
  WHISPER_MODEL_NOT_FOUND: 'Whisper model not found',
};

export class VoiceProcessingError extends Error {
  public constructor(public readonly category: VoiceErrorCategory) {
    super(messageByCategory[category]);
  }
}
