import { Readable } from 'node:stream';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WhatsAppMediaClient } from '../../src/clients/whatsapp-media.client.js';
import type { VoiceProcessingError } from '../../src/errors/voice-error.js';
import { VoiceTempFileService } from '../../src/services/voice-temp-file.service.js';

type TestHttpClient = ConstructorParameters<typeof WhatsAppMediaClient>[0];

let tempDir: string;

const streamFrom = (value: string): Readable => Readable.from([Buffer.from(value)]);

describe('WhatsAppMediaClient', () => {
  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), 'voice-media-'));
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('fetches media metadata and downloads audio', async () => {
    const metadataClient = {
      get: vi.fn().mockResolvedValue({
        data: {
          url: 'https://lookaside.example/media',
          mime_type: 'audio/ogg',
          sha256: 'sha',
          file_size: 5,
        },
      }),
    };
    const downloadClient = {
      get: vi.fn().mockResolvedValue({
        data: streamFrom('voice'),
        headers: {},
      }),
    };
    const client = new WhatsAppMediaClient(
      metadataClient as TestHttpClient,
      downloadClient as TestHttpClient,
      new VoiceTempFileService(tempDir),
    );

    const result = await client.downloadAudio(
      {
        mediaId: 'media_123',
        webhookMimeType: null,
        webhookSha256: null,
      },
      { requestId: 'request-1', messageId: 'wamid.voice' },
    );

    expect(metadataClient.get).toHaveBeenCalledWith('/media_123');
    expect(downloadClient.get).toHaveBeenCalledWith(
      'https://lookaside.example/media',
      { responseType: 'stream' },
    );
    expect(result).toMatchObject({
      mediaId: 'media_123',
      mimeType: 'audio/ogg',
      sha256: 'sha',
      fileSizeBytes: 5,
    });
  });

  it('handles expired media URLs', async () => {
    const metadataClient = {
      get: vi.fn().mockResolvedValue({
        data: {
          url: 'https://lookaside.example/expired',
          mime_type: 'audio/ogg',
        },
      }),
    };
    const downloadClient = {
      get: vi.fn().mockRejectedValue({
        isAxiosError: true,
        response: { status: 404 },
      }),
    };
    const client = new WhatsAppMediaClient(
      metadataClient as TestHttpClient,
      downloadClient as TestHttpClient,
      new VoiceTempFileService(tempDir),
    );

    await expect(
      client.downloadAudio(
        {
          mediaId: 'media_123',
          webhookMimeType: null,
          webhookSha256: null,
        },
        { requestId: 'request-1', messageId: 'wamid.voice' },
      ),
    ).rejects.toMatchObject({
      category: 'VOICE_MEDIA_DOWNLOAD_FAILED',
    } satisfies Partial<VoiceProcessingError>);
  });

  it('handles unauthorized metadata requests', async () => {
    const metadataClient = {
      get: vi.fn().mockRejectedValue({
        isAxiosError: true,
        response: { status: 401 },
      }),
    };
    const client = new WhatsAppMediaClient(
      metadataClient as TestHttpClient,
      undefined,
      new VoiceTempFileService(tempDir),
    );

    await expect(
      client.downloadAudio(
        {
          mediaId: 'media_123',
          webhookMimeType: null,
          webhookSha256: null,
        },
        { requestId: 'request-1', messageId: 'wamid.voice' },
      ),
    ).rejects.toMatchObject({
      category: 'VOICE_MEDIA_DOWNLOAD_FAILED',
    } satisfies Partial<VoiceProcessingError>);
  });

  it('handles timeouts', async () => {
    const metadataClient = {
      get: vi.fn().mockRejectedValue({
        isAxiosError: true,
        code: 'ECONNABORTED',
      }),
    };
    const client = new WhatsAppMediaClient(
      metadataClient as TestHttpClient,
      undefined,
      new VoiceTempFileService(tempDir),
    );

    await expect(
      client.downloadAudio(
        {
          mediaId: 'media_123',
          webhookMimeType: null,
          webhookSha256: null,
        },
        { requestId: 'request-1', messageId: 'wamid.voice' },
      ),
    ).rejects.toMatchObject({
      category: 'VOICE_PROCESSING_TIMEOUT',
    } satisfies Partial<VoiceProcessingError>);
  });

  it('enforces metadata size limit before downloading', async () => {
    const metadataClient = {
      get: vi.fn().mockResolvedValue({
        data: {
          url: 'https://lookaside.example/media',
          mime_type: 'audio/ogg',
          file_size: 11 * 1024 * 1024,
        },
      }),
    };
    const downloadClient = {
      get: vi.fn(),
    };
    const client = new WhatsAppMediaClient(
      metadataClient as TestHttpClient,
      downloadClient as TestHttpClient,
      new VoiceTempFileService(tempDir),
    );

    await expect(
      client.downloadAudio(
        {
          mediaId: 'media_123',
          webhookMimeType: null,
          webhookSha256: null,
        },
        { requestId: 'request-1', messageId: 'wamid.voice' },
      ),
    ).rejects.toMatchObject({
      category: 'VOICE_FILE_TOO_LARGE',
    } satisfies Partial<VoiceProcessingError>);
    expect(downloadClient.get).not.toHaveBeenCalled();
  });
});
