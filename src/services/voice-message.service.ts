import { WhatsAppMediaClient } from '../clients/whatsapp-media.client.js';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import type { IncomingWhatsAppAudioMessage } from '../types/whatsapp.types.js';
import type {
  DownloadedWhatsAppMedia,
  SpeechToTextProvider,
  TranscriptionResult,
} from '../types/voice.types.js';
import { logger } from '../utils/logger.js';
import { maskPhoneNumber } from '../utils/phone-number-mask.js';
import { AudioConversionService } from './audio-conversion.service.js';
import { AudioValidationService } from './audio-validation.service.js';
import { ConversationService } from './conversation.service.js';
import { createSpeechToTextProvider } from './speech-to-text.provider.js';
import {
  voiceConcurrencyLimiter,
  type VoiceConcurrencyLimiter,
} from './voice-concurrency-limiter.js';
import { VoiceTempFileService } from './voice-temp-file.service.js';
import { WhatsAppMessageService } from './whatsapp-message.service.js';

type ServiceOptions = {
  requestId: string;
  contextKey?: string | undefined;
  phoneNumber?: string | undefined;
};

type ConversationResponder = {
  respond(
    message: string,
    limit: number,
    options: ServiceOptions,
  ): Promise<{
    replyText: string;
    language: string;
    status: string;
  }>;
};

type WhatsAppReplySender = {
  sendTextReply(
    input: {
      to: string;
      replyText: string;
      incomingMessageId?: string | undefined;
    },
    options: ServiceOptions,
  ): Promise<unknown>;
};

type MediaDownloader = {
  downloadAudio(
    input: {
      mediaId: string;
      webhookMimeType: string | null;
      webhookSha256: string | null;
    },
    options: { requestId: string; messageId: string },
  ): Promise<DownloadedWhatsAppMedia>;
};

const DEFAULT_CONVERSATION_LIMIT = 3;

const voiceProcessingFallback =
  'Voice note process nahi ho paya. Kripya 60 seconds se chhota aur clear voice note bhejein.';

const voiceQueueFullReply =
  'Voice service abhi busy hai. Kripya thodi der baad dobara try karein.';

const unclearVoiceReply =
  'Voice note clear nahi tha.\n\nKripya fasal aur mandi ka naam dobara bolein.\n\nExample:\n"Indore mandi me gehu ka bhav"';

const toUserReply = (error: VoiceProcessingError): string => {
  if (error.category === 'VOICE_QUEUE_FULL') {
    return voiceQueueFullReply;
  }

  if (error.category === 'VOICE_TRANSCRIPTION_EMPTY') {
    return unclearVoiceReply;
  }

  return voiceProcessingFallback;
};

const shouldIncludeTranscription = (): boolean =>
  env.voice.includeTranscriptionInReply && !env.isProduction;

export class VoiceMessageService {
  public constructor(
    private readonly mediaClient: MediaDownloader = new WhatsAppMediaClient(),
    private readonly audioValidationService = new AudioValidationService(),
    private readonly audioConversionService = new AudioConversionService(),
    private readonly speechToTextProvider: SpeechToTextProvider = createSpeechToTextProvider(),
    private readonly conversationService: ConversationResponder = new ConversationService(),
    private readonly whatsappMessageService: WhatsAppReplySender = new WhatsAppMessageService(),
    private readonly tempFileService = new VoiceTempFileService(),
    private readonly limiter: VoiceConcurrencyLimiter = voiceConcurrencyLimiter,
  ) {}

  public async processVoiceMessage(
    message: IncomingWhatsAppAudioMessage,
    options: ServiceOptions,
  ): Promise<void> {
    const startedAt = Date.now();
    const maskedSender = maskPhoneNumber(message.from);

    if (!env.voice.enabled) {
      await this.sendSafeReply(message, voiceProcessingFallback, options);
      logger.info('WhatsApp voice note skipped because feature is disabled', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender,
        messageType: message.type,
      });
      return;
    }

    try {
      await this.limiter.run(async () =>
        this.processVoiceMessageNow(message, options, startedAt),
      );
    } catch (error) {
      const voiceError =
        error instanceof VoiceProcessingError
          ? error
          : new VoiceProcessingError('VOICE_TRANSCRIPTION_FAILED');

      logger.error('WhatsApp voice note processing failed', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender,
        messageType: message.type,
        category: voiceError.category,
        processingDurationMs: Date.now() - startedAt,
      });

      await this.sendSafeReply(message, toUserReply(voiceError), options);
    }
  }

  private async processVoiceMessageNow(
    message: IncomingWhatsAppAudioMessage,
    options: ServiceOptions,
    startedAt: number,
  ): Promise<void> {
    const maskedSender = maskPhoneNumber(message.from);
    const tempFiles: string[] = [];

    try {
      const media = await this.mediaClient.downloadAudio(
        {
          mediaId: message.mediaId,
          webhookMimeType: message.mimeType,
          webhookSha256: message.sha256,
        },
        { requestId: options.requestId, messageId: message.messageId },
      );
      tempFiles.push(media.filePath);

      const validation = await this.audioValidationService.validateFile({
        filePath: media.filePath,
        mimeType: media.mimeType,
        fileSizeBytes: media.fileSizeBytes,
      });

      const conversion = await this.audioConversionService.normalizeToWav(
        {
          filePath: media.filePath,
          mimeType: validation.mimeType,
        },
        { requestId: options.requestId, messageId: message.messageId },
      );

      if (conversion.converted) {
        tempFiles.push(conversion.outputPath);
      }

      this.audioValidationService.validateDuration(conversion.durationSeconds);

      const transcriptionStartedAt = Date.now();
      const transcription = await this.speechToTextProvider.transcribe({
        filePath: conversion.outputPath,
        mimeType: 'audio/wav',
        requestedLanguage:
          env.voice.whisperLanguageMode === 'auto'
            ? null
            : env.voice.whisperLanguageMode,
      });
      const normalizedText = this.normalizeTranscriptionText(transcription);

      const conversation = await this.conversationService.respond(
        normalizedText,
        DEFAULT_CONVERSATION_LIMIT,
        options,
      );
      const replyText = shouldIncludeTranscription()
        ? `Maine suna: ${normalizedText}\n\n${conversation.replyText}`
        : conversation.replyText;

      await this.sendSafeReply(message, replyText, options);

      logger.info('WhatsApp voice note processed', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender,
        messageType: message.type,
        mimeType: validation.mimeType,
        isVoiceNote: message.isVoiceNote,
        audioFileSizeBytes: validation.fileSizeBytes,
        audioDurationSeconds: conversion.durationSeconds,
        transcriptionDurationMs: Date.now() - transcriptionStartedAt,
        detectedLanguage: transcription.detectedLanguage,
        transcriptionCharacterCount: normalizedText.length,
        conversationStatus: conversation.status,
        conversationLanguage: conversation.language,
        totalProcessingDurationMs: Date.now() - startedAt,
      });
    } finally {
      await this.tempFileService.cleanup(tempFiles, {
        requestId: options.requestId,
        messageId: message.messageId,
      });
    }
  }

  private normalizeTranscriptionText(
    transcription: TranscriptionResult,
  ): string {
    const text = transcription.text.replace(/\s+/gu, ' ').trim();

    if (text.length === 0) {
      throw new VoiceProcessingError('VOICE_TRANSCRIPTION_EMPTY');
    }

    return text;
  }

  private async sendSafeReply(
    message: IncomingWhatsAppAudioMessage,
    replyText: string,
    options: ServiceOptions,
  ): Promise<void> {
    await this.whatsappMessageService.sendTextReply(
      {
        to: message.from,
        replyText,
        incomingMessageId: message.messageId,
      },
      options,
    );
  }
}
