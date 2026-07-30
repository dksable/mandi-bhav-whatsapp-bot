import { describe, expect, it, vi } from 'vitest';
import { VoiceProcessingError } from '../../src/errors/voice-error.js';
import { VoiceMessageService } from '../../src/services/voice-message.service.js';
import type { IncomingWhatsAppAudioMessage } from '../../src/types/whatsapp.types.js';
import type { DownloadedWhatsAppMedia } from '../../src/types/voice.types.js';

const audioMessage: IncomingWhatsAppAudioMessage = {
  messageId: 'wamid.voice-1',
  from: '919876543210',
  timestamp: '1780000000',
  type: 'audio',
  mediaId: 'media_123',
  mimeType: 'audio/ogg; codecs=opus',
  sha256: 'sha',
  isVoiceNote: true,
  phoneNumberId: '1234567890',
};

const media: DownloadedWhatsAppMedia = {
  mediaId: 'media_123',
  mimeType: 'audio/ogg',
  sha256: 'sha',
  filePath: '/tmp/source.ogg',
  fileSizeBytes: 5,
};

const createService = (
  overrides: {
    mediaClient?: Partial<ConstructorParameters<typeof VoiceMessageService>[0]>;
    audioValidationService?: Partial<
      ConstructorParameters<typeof VoiceMessageService>[1]
    >;
    audioConversionService?: Partial<
      ConstructorParameters<typeof VoiceMessageService>[2]
    >;
    speechToTextProvider?: Partial<
      ConstructorParameters<typeof VoiceMessageService>[3]
    >;
    conversationService?: Partial<
      ConstructorParameters<typeof VoiceMessageService>[4]
    >;
    whatsappMessageService?: Partial<
      ConstructorParameters<typeof VoiceMessageService>[5]
    >;
    tempFileService?: Partial<ConstructorParameters<typeof VoiceMessageService>[6]>;
    limiter?: Partial<ConstructorParameters<typeof VoiceMessageService>[7]>;
  } = {},
): {
  service: VoiceMessageService;
  mediaClient: { downloadAudio: ReturnType<typeof vi.fn> };
  audioConversionService: { normalizeToWav: ReturnType<typeof vi.fn> };
  speechToTextProvider: { transcribe: ReturnType<typeof vi.fn> };
  conversationService: { respond: ReturnType<typeof vi.fn> };
  whatsappMessageService: { sendTextReply: ReturnType<typeof vi.fn> };
  tempFileService: { cleanup: ReturnType<typeof vi.fn> };
} => {
  const mediaClient = {
    downloadAudio: vi.fn().mockResolvedValue(media),
    ...overrides.mediaClient,
  };
  const audioValidationService = {
    validateFile: vi.fn().mockResolvedValue({
      mimeType: 'audio/ogg',
      fileSizeBytes: 5,
    }),
    validateDuration: vi.fn(),
    ...overrides.audioValidationService,
  };
  const audioConversionService = {
    normalizeToWav: vi.fn().mockResolvedValue({
      outputPath: '/tmp/converted.wav',
      durationSeconds: 2,
      converted: true,
    }),
    ...overrides.audioConversionService,
  };
  const speechToTextProvider = {
    transcribe: vi.fn().mockResolvedValue({
      text: 'Indore mandi me gehu ka bhav',
      detectedLanguage: 'hi',
      durationSeconds: 1,
      confidence: null,
      provider: 'mock',
    }),
    ...overrides.speechToTextProvider,
  };
  const conversationService = {
    respond: vi.fn().mockResolvedValue({
      replyText: 'formatted mandi reply',
      language: 'HINGLISH',
      status: 'DATA_FOUND',
    }),
    ...overrides.conversationService,
  };
  const whatsappMessageService = {
    sendTextReply: vi.fn().mockResolvedValue({}),
    ...overrides.whatsappMessageService,
  };
  const tempFileService = {
    cleanup: vi.fn().mockResolvedValue(undefined),
    ...overrides.tempFileService,
  };
  const limiter = {
    run: vi.fn(async (task: () => Promise<unknown>) => await task()),
    ...overrides.limiter,
  };

  return {
    service: new VoiceMessageService(
      mediaClient,
      audioValidationService,
      audioConversionService,
      speechToTextProvider,
      conversationService,
      whatsappMessageService,
      tempFileService,
      limiter,
    ),
    mediaClient,
    audioConversionService,
    speechToTextProvider,
    conversationService,
    whatsappMessageService,
    tempFileService,
  };
};

const getFirstReplyText = (
  whatsappMessageService: ReturnType<typeof createService>['whatsappMessageService'],
): string => {
  const firstCall = whatsappMessageService.sendTextReply.mock.calls[0];
  const input = firstCall?.[0] as { replyText?: string } | undefined;

  return input?.replyText ?? '';
};

describe('VoiceMessageService', () => {
  it('processes Hindi voice transcription through conversation flow', async () => {
    const { service, conversationService, whatsappMessageService } =
      createService({
        speechToTextProvider: {
          transcribe: vi.fn().mockResolvedValue({
            text: 'इंदौर मंडी में गेहूं का भाव बताओ',
            detectedLanguage: 'hi',
            durationSeconds: 1,
            confidence: null,
            provider: 'mock',
          }),
        },
      });

    await service.processVoiceMessage(audioMessage, { requestId: 'request-1' });

    expect(conversationService.respond).toHaveBeenCalledWith(
      'इंदौर मंडी में गेहूं का भाव बताओ',
      3,
      { requestId: 'request-1' },
    );
    expect(whatsappMessageService.sendTextReply).toHaveBeenCalledWith(
      {
        to: '919876543210',
        replyText: 'formatted mandi reply',
        incomingMessageId: 'wamid.voice-1',
      },
      { requestId: 'request-1' },
    );
  });

  it('processes Hinglish and English transcriptions', async () => {
    for (const text of [
      'Indore mandi me gehu ka bhav batao',
      'What is the wheat price in Indore mandi?',
    ]) {
      const { service, conversationService } = createService({
        speechToTextProvider: {
          transcribe: vi.fn().mockResolvedValue({
            text,
            detectedLanguage: 'en',
            durationSeconds: 1,
            confidence: null,
            provider: 'mock',
          }),
        },
      });

      await service.processVoiceMessage(audioMessage, {
        requestId: 'request-1',
      });

      expect(conversationService.respond).toHaveBeenCalledWith(
        text,
        3,
        { requestId: 'request-1' },
      );
    }
  });

  it('sends clarification for empty transcription and deletes temp files', async () => {
    const { service, whatsappMessageService, tempFileService } = createService({
      speechToTextProvider: {
        transcribe: vi
          .fn()
          .mockRejectedValue(new VoiceProcessingError('VOICE_TRANSCRIPTION_EMPTY')),
      },
    });

    await service.processVoiceMessage(audioMessage, { requestId: 'request-1' });

    expect(getFirstReplyText(whatsappMessageService)).toContain(
      'Voice note clear nahi tha',
    );
    expect(tempFileService.cleanup).toHaveBeenCalledWith(
      ['/tmp/source.ogg', '/tmp/converted.wav'],
      {
        requestId: 'request-1',
        messageId: 'wamid.voice-1',
      },
    );
  });

  it('sends safe reply for download failure', async () => {
    const { service, whatsappMessageService, tempFileService } = createService({
      mediaClient: {
        downloadAudio: vi
          .fn()
          .mockRejectedValue(
            new VoiceProcessingError('VOICE_MEDIA_DOWNLOAD_FAILED'),
          ),
      },
    });

    await service.processVoiceMessage(audioMessage, { requestId: 'request-1' });

    expect(getFirstReplyText(whatsappMessageService)).toContain(
      'Voice note process nahi ho paya',
    );
    expect(tempFileService.cleanup).toHaveBeenCalledWith([], {
      requestId: 'request-1',
      messageId: 'wamid.voice-1',
    });
  });

  it('sends safe reply for conversion failure and cleans source file', async () => {
    const { service, whatsappMessageService, tempFileService } = createService({
      audioConversionService: {
        normalizeToWav: vi
          .fn()
          .mockRejectedValue(new VoiceProcessingError('VOICE_CONVERSION_FAILED')),
      },
    });

    await service.processVoiceMessage(audioMessage, { requestId: 'request-1' });

    expect(getFirstReplyText(whatsappMessageService)).toContain(
      'Voice note process nahi ho paya',
    );
    expect(tempFileService.cleanup).toHaveBeenCalledWith(['/tmp/source.ogg'], {
      requestId: 'request-1',
      messageId: 'wamid.voice-1',
    });
  });

  it('sends busy reply when queue is full', async () => {
    const { service, whatsappMessageService, mediaClient } = createService({
      limiter: {
        run: vi
          .fn()
          .mockRejectedValue(new VoiceProcessingError('VOICE_QUEUE_FULL')),
      },
    });

    await service.processVoiceMessage(audioMessage, { requestId: 'request-1' });

    expect(mediaClient.downloadAudio).not.toHaveBeenCalled();
    expect(getFirstReplyText(whatsappMessageService)).toContain(
      'Voice service abhi busy hai',
    );
  });
});
