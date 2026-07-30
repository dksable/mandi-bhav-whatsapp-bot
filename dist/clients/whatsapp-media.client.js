import { createWriteStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import axios, { AxiosError } from 'axios';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import { VoiceTempFileService } from '../services/voice-temp-file.service.js';
import { logger } from '../utils/logger.js';
const isValidMediaId = (mediaId) => /^[A-Za-z0-9._-]+$/.test(mediaId);
class DownloadSizeLimiter extends Transform {
    maxBytes;
    totalBytes = 0;
    constructor(maxBytes) {
        super();
        this.maxBytes = maxBytes;
    }
    _transform(chunk, encoding, callback) {
        this.totalBytes += chunk.length;
        if (this.totalBytes > this.maxBytes) {
            callback(new VoiceProcessingError('VOICE_FILE_TOO_LARGE'));
            return;
        }
        callback(null, chunk);
    }
}
const toVoiceError = (error) => {
    if (error instanceof VoiceProcessingError) {
        return error;
    }
    if (axios.isAxiosError(error)) {
        if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
            return new VoiceProcessingError('VOICE_PROCESSING_TIMEOUT');
        }
        return new VoiceProcessingError('VOICE_MEDIA_DOWNLOAD_FAILED');
    }
    return new VoiceProcessingError('VOICE_MEDIA_DOWNLOAD_FAILED');
};
export class WhatsAppMediaClient {
    tempFileService;
    metadataClient;
    downloadClient;
    constructor(metadataClient, downloadClient, tempFileService = new VoiceTempFileService()) {
        this.tempFileService = tempFileService;
        this.metadataClient =
            metadataClient ??
                axios.create({
                    baseURL: `${env.whatsapp.apiBaseUrl}/${env.whatsapp.graphApiVersion}`,
                    timeout: env.voice.whatsappMediaTimeoutMs,
                    headers: {
                        Authorization: `Bearer ${env.whatsapp.accessToken}`,
                    },
                });
        this.downloadClient =
            downloadClient ??
                axios.create({
                    timeout: env.voice.whatsappMediaTimeoutMs,
                    headers: {
                        Authorization: `Bearer ${env.whatsapp.accessToken}`,
                    },
                    responseType: 'stream',
                });
    }
    async downloadAudio(input, options) {
        if (!input.mediaId || !isValidMediaId(input.mediaId)) {
            throw new VoiceProcessingError('VOICE_MEDIA_DOWNLOAD_FAILED');
        }
        const startedAt = Date.now();
        try {
            const metadata = await this.fetchMetadata(input.mediaId);
            const mimeType = metadata.mime_type ?? input.webhookMimeType;
            const sha256 = metadata.sha256 ?? input.webhookSha256;
            const expectedSizeBytes = metadata.file_size ?? null;
            const maxFileSizeBytes = env.voice.maxFileSizeMb * 1024 * 1024;
            if (expectedSizeBytes !== null && expectedSizeBytes > maxFileSizeBytes) {
                throw new VoiceProcessingError('VOICE_FILE_TOO_LARGE');
            }
            if (!metadata.url) {
                throw new VoiceProcessingError('VOICE_MEDIA_DOWNLOAD_FAILED');
            }
            const filePath = await this.tempFileService.createTempPath(mimeType);
            const response = await this.downloadClient.get(metadata.url, {
                responseType: 'stream',
            });
            await pipeline(response.data, new DownloadSizeLimiter(maxFileSizeBytes), createWriteStream(filePath, { flags: 'wx' }));
            const fileStats = await stat(filePath);
            logger.info('WhatsApp audio media downloaded', {
                requestId: options.requestId,
                messageId: options.messageId,
                mediaId: input.mediaId,
                mimeType,
                audioFileSizeBytes: fileStats.size,
                mediaDownloadDurationMs: Date.now() - startedAt,
            });
            return {
                mediaId: input.mediaId,
                mimeType,
                sha256: sha256 ?? null,
                filePath,
                fileSizeBytes: fileStats.size,
            };
        }
        catch (error) {
            const voiceError = toVoiceError(error);
            logger.error('WhatsApp audio media download failed', {
                requestId: options.requestId,
                messageId: options.messageId,
                mediaId: input.mediaId,
                category: voiceError.category,
                statusCode: axios.isAxiosError(error) ? error.response?.status : null,
                mediaDownloadDurationMs: Date.now() - startedAt,
            });
            throw voiceError;
        }
    }
    async fetchMetadata(mediaId) {
        const response = await this.metadataClient.get(`/${mediaId}`);
        return response.data;
    }
}
//# sourceMappingURL=whatsapp-media.client.js.map