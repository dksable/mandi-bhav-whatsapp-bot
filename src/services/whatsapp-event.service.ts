import { markMessageAsProcessing } from '../cache/processed-message.cache.js';
import { env } from '../config/env.js';
import { parseWhatsAppWebhook } from '../parsers/whatsapp-webhook.parser.js';
import { createConversationContextKey } from './conversation-context.store.js';
import { ConversationService } from './conversation.service.js';
import { VoiceMessageService } from './voice-message.service.js';
import { WhatsAppLocationMessageService } from './whatsapp-location-message.service.js';
import { WhatsAppMessageService } from './whatsapp-message.service.js';
import type { IncomingWhatsAppLocationMessage } from '../types/location.types.js';
import type {
  IncomingWhatsAppAudioMessage,
  IncomingWhatsAppMessage,
  WhatsAppMessageStatus,
} from '../types/whatsapp.types.js';
import { logger } from '../utils/logger.js';
import { maskPhoneNumber } from '../utils/phone-number-mask.js';

type WhatsAppEventServiceOptions = {
  requestId: string;
};

type ConversationResponder = {
  respond(
    message: string,
    limit: number,
    options: {
      requestId: string;
      contextKey?: string | undefined;
      phoneNumber?: string | undefined;
    },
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
    options: { requestId: string },
  ): Promise<unknown>;
};

const CONCURRENCY_LIMIT = 3;
const DEFAULT_CONVERSATION_LIMIT = 3;

const unsupportedTextReply =
  'Abhi sirf text message supported hai.\n\nExample:\nIndore mandi me gehu ka bhav';

const fallbackReply =
  'Mandi bhav check karne me problem aa rahi hai.\n\nKripya thodi der baad dobara try karein.';

export class WhatsAppEventService {
  public constructor(
    private readonly conversationService: ConversationResponder = new ConversationService(),
    private readonly whatsappMessageService: WhatsAppReplySender = new WhatsAppMessageService(),
    private readonly voiceMessageService = new VoiceMessageService(),
    private readonly locationMessageService = new WhatsAppLocationMessageService(),
  ) {}

  public async processEvent(
    payload: unknown,
    options: WhatsAppEventServiceOptions,
  ): Promise<void> {
    const parsedEvent = parseWhatsAppWebhook(payload);

    this.logStatuses(parsedEvent.statuses, options);

    await this.processMessages(parsedEvent.messages, options);
  }

  private async processMessages(
    messages: IncomingWhatsAppMessage[],
    options: WhatsAppEventServiceOptions,
  ): Promise<void> {
    for (let index = 0; index < messages.length; index += CONCURRENCY_LIMIT) {
      const batch = messages.slice(index, index + CONCURRENCY_LIMIT);

      await Promise.allSettled(
        batch.map((message) => this.processMessage(message, options)),
      );
    }
  }

  private async processMessage(
    message: IncomingWhatsAppMessage,
    options: WhatsAppEventServiceOptions,
  ): Promise<void> {
    const startedAt = Date.now();
    const maskedSender = maskPhoneNumber(message.from);
    const contextKey = createConversationContextKey(message.from);

    if (!markMessageAsProcessing(message.messageId)) {
      logger.info('Duplicate WhatsApp message ignored', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender,
        duplicate: true,
      });
      return;
    }

    try {
      if (message.type === 'audio') {
        await this.voiceMessageService.processVoiceMessage(
          message as IncomingWhatsAppAudioMessage,
          { ...options, contextKey, phoneNumber: message.from },
        );
        return;
      }

      if (message.type === 'location') {
        await this.locationMessageService.processLocationMessage(
          message as IncomingWhatsAppLocationMessage,
          { ...options, contextKey, phoneNumber: message.from },
        );
        return;
      }

      const text = message.type === 'text' ? message.text : null;

      if (text === null) {
        await this.whatsappMessageService.sendTextReply(
          {
            to: message.from,
            replyText: unsupportedTextReply,
            incomingMessageId: message.messageId,
          },
          options,
        );
        logger.info('Unsupported WhatsApp message type handled', {
          requestId: options.requestId,
          messageId: message.messageId,
          maskedSender,
          messageType: message.type,
          processingDurationMs: Date.now() - startedAt,
        });
        return;
      }

      const conversation = await this.conversationService.respond(
        text,
        DEFAULT_CONVERSATION_LIMIT,
        { ...options, contextKey, phoneNumber: message.from },
      );

      await this.whatsappMessageService.sendTextReply(
        {
          to: message.from,
          replyText: conversation.replyText,
          incomingMessageId: message.messageId,
        },
        options,
      );

      logger.info('WhatsApp text message processed', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender,
        messageType: message.type,
        detectedLanguage: conversation.language,
        conversationStatus: conversation.status,
        processingDurationMs: Date.now() - startedAt,
      });
    } catch (error) {
      logger.error('WhatsApp message processing failed', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender,
        messageType: message.type,
        message: error instanceof Error ? error.message : 'Unknown error',
      });

      if (message.type === 'text') {
        await this.trySendFallback(message, options);
      }
    }
  }

  private async trySendFallback(
    message: IncomingWhatsAppMessage,
    options: WhatsAppEventServiceOptions,
  ): Promise<void> {
    try {
      await this.whatsappMessageService.sendTextReply(
        {
          to: message.from,
          replyText: fallbackReply,
          incomingMessageId: message.messageId,
        },
        options,
      );
    } catch (sendError) {
      logger.error('WhatsApp fallback reply failed', {
        requestId: options.requestId,
        messageId: message.messageId,
        maskedSender: maskPhoneNumber(message.from),
        message:
          sendError instanceof Error ? sendError.message : 'Unknown send error',
      });
    }
  }

  private logStatuses(
    statuses: WhatsAppMessageStatus[],
    options: WhatsAppEventServiceOptions,
  ): void {
    for (const status of statuses) {
      logger.info('WhatsApp message status received', {
        requestId: options.requestId,
        messageId: status.messageId,
        status: status.status,
        timestamp: status.timestamp,
        maskedRecipient:
          status.recipientId !== null
            ? maskPhoneNumber(status.recipientId)
            : null,
        errorCode: status.errorCode,
        debug: env.whatsapp.debugLogging && !env.isProduction,
      });
    }
  }
}
