import { stat } from 'node:fs/promises';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import type { AudioValidationResult } from '../types/voice.types.js';

const SUPPORTED_AUDIO_MIME_TYPES = new Set([
  'audio/ogg',
  'audio/opus',
  'audio/mpeg',
  'audio/mp4',
  'audio/aac',
  'audio/wav',
  'audio/x-wav',
]);

export const normalizeAudioMimeType = (mimeType: string | null): string | null =>
  mimeType?.split(';')[0]?.trim().toLocaleLowerCase('en-US') ?? null;

export const isSupportedAudioMimeType = (mimeType: string | null): boolean => {
  const normalized = normalizeAudioMimeType(mimeType);

  return normalized !== null && SUPPORTED_AUDIO_MIME_TYPES.has(normalized);
};

export class AudioValidationService {
  public validateMimeType(mimeType: string | null): string {
    const normalized = normalizeAudioMimeType(mimeType);

    if (normalized === null || !SUPPORTED_AUDIO_MIME_TYPES.has(normalized)) {
      throw new VoiceProcessingError('VOICE_FORMAT_UNSUPPORTED');
    }

    return normalized;
  }

  public async validateFile(input: {
    filePath: string;
    mimeType: string | null;
    fileSizeBytes?: number | undefined;
  }): Promise<AudioValidationResult> {
    const mimeType = this.validateMimeType(input.mimeType);
    const fileSizeBytes =
      input.fileSizeBytes ?? (await stat(input.filePath)).size;
    const maxFileSizeBytes = env.voice.maxFileSizeMb * 1024 * 1024;

    if (fileSizeBytes <= 0) {
      throw new VoiceProcessingError('VOICE_MEDIA_DOWNLOAD_FAILED');
    }

    if (fileSizeBytes > maxFileSizeBytes) {
      throw new VoiceProcessingError('VOICE_FILE_TOO_LARGE');
    }

    return {
      mimeType,
      fileSizeBytes,
    };
  }

  public validateDuration(durationSeconds: number | null): void {
    if (
      durationSeconds !== null &&
      durationSeconds > env.voice.maxAudioSeconds
    ) {
      throw new VoiceProcessingError('VOICE_DURATION_EXCEEDED');
    }
  }
}
