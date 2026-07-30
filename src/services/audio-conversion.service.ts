import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import { VoiceTempFileService } from './voice-temp-file.service.js';
import { normalizeAudioMimeType } from './audio-validation.service.js';
import type { AudioConversionResult } from '../types/voice.types.js';
import { logger } from '../utils/logger.js';

type ProcessResult = {
  stdout: string;
  stderr: string;
};

const WAV_MIME_TYPES = new Set(['audio/wav', 'audio/x-wav']);
const MAX_CAPTURE_BYTES = 16 * 1024;

const capture = (current: string, chunk: Buffer): string =>
  `${current}${chunk.toString('utf8')}`.slice(-MAX_CAPTURE_BYTES);

const runProcess = async (
  command: string,
  args: string[],
  timeoutMs: number,
  timeoutCategory:
    | 'VOICE_PROCESSING_TIMEOUT'
    | 'VOICE_CONVERSION_FAILED' = 'VOICE_CONVERSION_FAILED',
): Promise<ProcessResult> =>
  await new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      settled = true;
      child.kill('SIGKILL');
      reject(new VoiceProcessingError(timeoutCategory));
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      stdout = capture(stdout, chunk);
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderr = capture(stderr, chunk);
    });

    child.on('error', () => {
      clearTimeout(timer);
      if (!settled) {
        reject(new VoiceProcessingError('VOICE_CONVERSION_FAILED'));
      }
    });

    child.on('close', (code) => {
      clearTimeout(timer);

      if (settled) {
        return;
      }

      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }

      reject(new VoiceProcessingError('VOICE_CONVERSION_FAILED'));
    });
  });

export class AudioConversionService {
  public constructor(private readonly tempFileService = new VoiceTempFileService()) {}

  public async normalizeToWav(
    input: {
      filePath: string;
      mimeType: string | null;
    },
    options: { requestId: string; messageId: string },
  ): Promise<AudioConversionResult> {
    const startedAt = Date.now();
    const normalizedMimeType = normalizeAudioMimeType(input.mimeType);
    const durationSeconds = await this.probeDuration(input.filePath);

    if (WAV_MIME_TYPES.has(normalizedMimeType ?? '')) {
      logger.info('Voice audio conversion skipped', {
        requestId: options.requestId,
        messageId: options.messageId,
        conversionDurationMs: Date.now() - startedAt,
        audioDurationSeconds: durationSeconds,
      });

      return {
        outputPath: input.filePath,
        durationSeconds,
        converted: false,
      };
    }

    const outputPath = await this.tempFileService.createConvertedPath();

    try {
      await runProcess(
        env.voice.ffmpegBinaryPath,
        [
          '-y',
          '-i',
          input.filePath,
          '-ac',
          '1',
          '-ar',
          '16000',
          '-f',
          'wav',
          outputPath,
        ],
        env.voice.whisperTimeoutMs,
      );

      const convertedDurationSeconds =
        (await this.probeDuration(outputPath)) ?? durationSeconds;

      logger.info('Voice audio converted', {
        requestId: options.requestId,
        messageId: options.messageId,
        conversionDurationMs: Date.now() - startedAt,
        audioDurationSeconds: convertedDurationSeconds,
      });

      return {
        outputPath,
        durationSeconds: convertedDurationSeconds,
        converted: true,
      };
    } catch (error) {
      if (error instanceof VoiceProcessingError) {
        throw error;
      }

      throw new VoiceProcessingError('VOICE_CONVERSION_FAILED');
    }
  }

  private async probeDuration(filePath: string): Promise<number | null> {
    try {
      const result = await runProcess(
        env.voice.ffprobeBinaryPath,
        [
          '-v',
          'error',
          '-show_entries',
          'format=duration',
          '-of',
          'default=noprint_wrappers=1:nokey=1',
          filePath,
        ],
        Math.min(env.voice.whisperTimeoutMs, 10000),
      );
      const parsed = Number(result.stdout.trim());

      return Number.isFinite(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
}
