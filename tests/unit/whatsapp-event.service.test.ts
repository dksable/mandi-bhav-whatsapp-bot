import { beforeEach, describe, expect, it, vi } from 'vitest';
import textMessage from '../fixtures/whatsapp/text-message.json' with { type: 'json' };
import audioMessage from '../fixtures/whatsapp/audio-message.json' with { type: 'json' };
import unsupportedImage from '../fixtures/whatsapp/unsupported-image.json' with { type: 'json' };
import statusDelivered from '../fixtures/whatsapp/status-delivered.json' with { type: 'json' };
import { clearProcessedMessageCache } from '../../src/cache/processed-message.cache.js';
import { createConversationContextKey } from '../../src/services/conversation-context.store.js';
import { ConversationService } from '../../src/services/conversation.service.js';
import { WhatsAppEventService } from '../../src/services/whatsapp-event.service.js';

type SendTextReplyInput = {
  to: string;
  replyText: string;
  incomingMessageId?: string | undefined;
};

const textPayload = (body: string, messageId: string) => ({
  object: 'whatsapp_business_account',
  entry: [
    {
      id: 'fake-business-account-id',
      changes: [
        {
          field: 'messages',
          value: {
            metadata: {
              phone_number_id: '1234567890',
            },
            messages: [
              {
                from: '919876543210',
                id: messageId,
                timestamp: '1780000000',
                type: 'text',
                text: {
                  body,
                },
              },
            ],
          },
        },
      ],
    },
  ],
});

describe('WhatsAppEventService', () => {
  beforeEach(() => {
    clearProcessedMessageCache();
  });

  it('text message calls conversation service and sends formatted reply', async () => {
    const conversationService = {
      respond: vi.fn().mockResolvedValue({
        replyText: 'formatted reply',
        language: 'HINGLISH',
        status: 'DATA_FOUND',
      }),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn().mockResolvedValue({}),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      { processVoiceMessage: vi.fn() },
    );

    await service.processEvent(textMessage, { requestId: 'request-1' });

    expect(conversationService.respond).toHaveBeenCalledWith(
      'Indore mandi me gehu ka bhav',
      3,
      {
        requestId: 'request-1',
        contextKey: createConversationContextKey('919876543210'),
        phoneNumber: '919876543210',
      },
    );
    expect(whatsappMessageService.sendTextReply).toHaveBeenCalledWith(
      {
        to: '919876543210',
        replyText: 'formatted reply',
        incomingMessageId: 'wamid.fake-text-1',
      },
      { requestId: 'request-1' },
    );
  });

  it('unsupported image sends guidance and skips conversation service', async () => {
    const conversationService = {
      respond: vi.fn(),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn().mockResolvedValue({}),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      { processVoiceMessage: vi.fn() },
    );

    await service.processEvent(unsupportedImage, { requestId: 'request-1' });

    expect(conversationService.respond).not.toHaveBeenCalled();
    expect(whatsappMessageService.sendTextReply).toHaveBeenCalledTimes(1);
    const firstCall = whatsappMessageService.sendTextReply.mock
      .calls[0]?.[0] as SendTextReplyInput | undefined;

    expect(firstCall?.replyText).toContain('sirf text message');
  });

  it('duplicate message is ignored', async () => {
    const conversationService = {
      respond: vi.fn().mockResolvedValue({
        replyText: 'formatted reply',
        language: 'HINGLISH',
        status: 'DATA_FOUND',
      }),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn().mockResolvedValue({}),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      { processVoiceMessage: vi.fn() },
    );

    await service.processEvent(textMessage, { requestId: 'request-1' });
    await service.processEvent(textMessage, { requestId: 'request-2' });

    expect(conversationService.respond).toHaveBeenCalledTimes(1);
    expect(whatsappMessageService.sendTextReply).toHaveBeenCalledTimes(1);
  });

  it('status event never triggers reply', async () => {
    const conversationService = {
      respond: vi.fn(),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn(),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      { processVoiceMessage: vi.fn() },
    );

    await service.processEvent(statusDelivered, { requestId: 'request-1' });

    expect(conversationService.respond).not.toHaveBeenCalled();
    expect(whatsappMessageService.sendTextReply).not.toHaveBeenCalled();
  });

  it('conversation failure sends fallback reply', async () => {
    const conversationService = {
      respond: vi.fn().mockRejectedValue(new Error('boom')),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn().mockResolvedValue({}),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      { processVoiceMessage: vi.fn() },
    );

    await service.processEvent(textMessage, { requestId: 'request-1' });

    expect(whatsappMessageService.sendTextReply).toHaveBeenCalledTimes(1);
    const firstCall = whatsappMessageService.sendTextReply.mock
      .calls[0]?.[0] as SendTextReplyInput | undefined;

    expect(firstCall?.replyText).toContain('problem aa rahi hai');
  });

  it('incomplete mandi query sends clarification instead of generic fallback', async () => {
    const conversationService = new ConversationService({
      getMandiPrices: vi.fn(),
    });
    const whatsappMessageService = {
      sendTextReply: vi.fn().mockResolvedValue({}),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      { processVoiceMessage: vi.fn() },
    );

    await service.processEvent(
      textPayload('Indore mandi', 'wamid.incomplete'),
      {
        requestId: 'request-1',
      },
    );

    const firstCall = whatsappMessageService.sendTextReply.mock
      .calls[0]?.[0] as SendTextReplyInput | undefined;

    expect(firstCall?.replyText).toContain('Kis fasal');
    expect(firstCall?.replyText).not.toContain('problem aa rahi hai');
  });

  it('audio message calls voice service and skips text conversation service', async () => {
    const conversationService = {
      respond: vi.fn(),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn(),
    };
    const voiceMessageService = {
      processVoiceMessage: vi.fn().mockResolvedValue(undefined),
    };
    const service = new WhatsAppEventService(
      conversationService,
      whatsappMessageService,
      voiceMessageService,
    );

    await service.processEvent(audioMessage, { requestId: 'request-1' });

    expect(conversationService.respond).not.toHaveBeenCalled();
    expect(whatsappMessageService.sendTextReply).not.toHaveBeenCalled();
    expect(voiceMessageService.processVoiceMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        messageId: 'wamid.fake-audio-1',
        type: 'audio',
        mediaId: 'media_123',
      }),
      {
        requestId: 'request-1',
        contextKey: createConversationContextKey('919876543210'),
        phoneNumber: '919876543210',
      },
    );
  });

  it('duplicate audio message is not reprocessed', async () => {
    const voiceMessageService = {
      processVoiceMessage: vi.fn().mockResolvedValue(undefined),
    };
    const service = new WhatsAppEventService(
      { respond: vi.fn() },
      { sendTextReply: vi.fn() },
      voiceMessageService,
    );

    await service.processEvent(audioMessage, { requestId: 'request-1' });
    await service.processEvent(audioMessage, { requestId: 'request-2' });

    expect(voiceMessageService.processVoiceMessage).toHaveBeenCalledTimes(1);
  });
});
