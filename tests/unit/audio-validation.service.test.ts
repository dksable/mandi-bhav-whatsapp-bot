import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { VoiceProcessingError } from '../../src/errors/voice-error.js';
import { AudioValidationService } from '../../src/services/audio-validation.service.js';

let tempDir: string;

describe('AudioValidationService', () => {
  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), 'voice-validation-'));
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('accepts OGG Opus voice notes', async () => {
    const filePath = path.join(tempDir, 'voice.ogg');
    await writeFile(filePath, Buffer.from('voice'));

    const result = await new AudioValidationService().validateFile({
      filePath,
      mimeType: 'audio/ogg; codecs=opus',
    });

    expect(result).toMatchObject({
      mimeType: 'audio/ogg',
      fileSizeBytes: 5,
    });
  });

  it('rejects unsupported MIME types', async () => {
    const filePath = path.join(tempDir, 'voice.bin');
    await writeFile(filePath, Buffer.from('voice'));

    await expect(
      new AudioValidationService().validateFile({
        filePath,
        mimeType: 'application/octet-stream',
      }),
    ).rejects.toMatchObject({
      category: 'VOICE_FORMAT_UNSUPPORTED',
    } satisfies Partial<VoiceProcessingError>);
  });

  it('rejects oversized files', async () => {
    const filePath = path.join(tempDir, 'voice.ogg');
    await writeFile(filePath, Buffer.from('voice'));

    await expect(
      new AudioValidationService().validateFile({
        filePath,
        mimeType: 'audio/ogg',
        fileSizeBytes: 11 * 1024 * 1024,
      }),
    ).rejects.toMatchObject({
      category: 'VOICE_FILE_TOO_LARGE',
    } satisfies Partial<VoiceProcessingError>);
  });

  it('rejects empty files', async () => {
    const filePath = path.join(tempDir, 'voice.ogg');
    await writeFile(filePath, Buffer.alloc(0));

    await expect(
      new AudioValidationService().validateFile({
        filePath,
        mimeType: 'audio/ogg',
      }),
    ).rejects.toMatchObject({
      category: 'VOICE_MEDIA_DOWNLOAD_FAILED',
    } satisfies Partial<VoiceProcessingError>);
  });
});
