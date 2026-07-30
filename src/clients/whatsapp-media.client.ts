import { createWriteStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Transform, type TransformCallback } from 'node:stream';
import axios, { AxiosError, type AxiosInstance } from 'axios';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import { VoiceTempFileService } from '../services/voice-temp-file.service.js';
import type { DownloadedWhatsAppMedia } from '../types/voice.types.js';
import { logger } from '../utils/logger.js';

type MediaMetadataResponse = {
  url?: string;
  mime_type?: string;
  sha256?: string;
  file_size?: number;
  id?: string;
};

const isValidMediaId = (mediaId: string): boolean =>
  /^[A-Za-z0-9._-]+$/.test(mediaId);

class DownloadSizeLimiter extends Transform {
  private totalBytes = 0;

  public constructor(private readonly maxBytes: number) {
    super();
  }

  public _transform(
    chunk: Buffer,
    encoding: BufferEncoding,
    callback: TransformCallback,
  ): void {
    this.totalBytes += chunk.length;

    if (this.totalBytes > this.maxBytes) {
      callback(new VoiceProcessingError('VOICE_FILE_TOO_LARGE'));
      return;
    }

    callback(null, chunk);
  }
}

const toVoiceError = (error: unknown): VoiceProcessingError => {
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
  private readonly metadataClient: AxiosInstance;
  private readonly downloadClient: AxiosInstance;

  public constructor(
    metadataClient?: AxiosInstance,
    downloadClient?: AxiosInstance,
    private readonly tempFileService = new VoiceTempFileService(),
  ) {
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

  public async downloadAudio(
    input: {
      mediaId: string;
      webhookMimeType: string | null;
      webhookSha256: string | null;
    },
    options: { requestId: string; messageId: string },
  ): Promise<DownloadedWhatsAppMedia> {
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
      const response = await this.downloadClient.get<NodeJS.ReadableStream>(
        metadata.url,
        {
          responseType: 'stream',
        },
      );

      await pipeline(
        response.data,
        new DownloadSizeLimiter(maxFileSizeBytes),
        createWriteStream(filePath, { flags: 'wx' }),
      );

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
    } catch (error) {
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

  private async fetchMetadata(mediaId: string): Promise<MediaMetadataResponse> {
    const response = await this.metadataClient.get<MediaMetadataResponse>(
      `/${mediaId}`,
    );

    return response.data;
  }
}
