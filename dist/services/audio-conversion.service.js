import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import { VoiceTempFileService } from './voice-temp-file.service.js';
import { normalizeAudioMimeType } from './audio-validation.service.js';
import { logger } from '../utils/logger.js';
const WAV_MIME_TYPES = new Set(['audio/wav', 'audio/x-wav']);
const MAX_CAPTURE_BYTES = 16 * 1024;
const capture = (current, chunk) => `${current}${chunk.toString('utf8')}`.slice(-MAX_CAPTURE_BYTES);
const runProcess = async (command, args, timeoutMs, timeoutCategory = 'VOICE_CONVERSION_FAILED') => await new Promise((resolve, reject) => {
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
    child.stdout.on('data', (chunk) => {
        stdout = capture(stdout, chunk);
    });
    child.stderr.on('data', (chunk) => {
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
    tempFileService;
    constructor(tempFileService = new VoiceTempFileService()) {
        this.tempFileService = tempFileService;
    }
    async normalizeToWav(input, options) {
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
            await runProcess(env.voice.ffmpegBinaryPath, [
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
            ], env.voice.whisperTimeoutMs);
            const convertedDurationSeconds = (await this.probeDuration(outputPath)) ?? durationSeconds;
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
        }
        catch (error) {
            if (error instanceof VoiceProcessingError) {
                throw error;
            }
            throw new VoiceProcessingError('VOICE_CONVERSION_FAILED');
        }
    }
    async probeDuration(filePath) {
        try {
            const result = await runProcess(env.voice.ffprobeBinaryPath, [
                '-v',
                'error',
                '-show_entries',
                'format=duration',
                '-of',
                'default=noprint_wrappers=1:nokey=1',
                filePath,
            ], Math.min(env.voice.whisperTimeoutMs, 10000));
            const parsed = Number(result.stdout.trim());
            return Number.isFinite(parsed) ? parsed : null;
        }
        catch {
            return null;
        }
    }
}
//# sourceMappingURL=audio-conversion.service.js.map