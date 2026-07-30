import { describe, expect, it, vi } from 'vitest';
import { ConversationContextStore } from '../../src/services/conversation-context.store.js';
import { LocationResolutionService } from '../../src/services/location-resolution.service.js';
import { NearestMandiService } from '../../src/services/nearest-mandi.service.js';
import { WhatsAppLocationMessageService } from '../../src/services/whatsapp-location-message.service.js';
import type {
  IncomingWhatsAppLocationMessage,
  LocationProvider,
} from '../../src/types/location.types.js';

const locationMessage: IncomingWhatsAppLocationMessage = {
  messageId: 'wamid.fake-location-1',
  from: '919876543210',
  timestamp: '1780000000',
  type: 'location',
  latitude: 22.7196,
  longitude: 75.8577,
  name: 'Indore',
  address: 'Indore, Madhya Pradesh',
  phoneNumberId: '1234567890',
};

type SendTextReplyInput = {
  to: string;
  replyText: string;
  incomingMessageId?: string | undefined;
};

describe('WhatsAppLocationMessageService', () => {
  it('saves preferred location and asks for commodity', async () => {
    const contextStore = new ConversationContextStore();
    const locationProvider: LocationProvider = {
      reverseGeocode: vi.fn().mockResolvedValue({
        city: 'Indore',
        district: 'Indore',
        state: 'Madhya Pradesh',
        country: 'India',
        displayName: 'Indore, Madhya Pradesh, India',
        latitude: 22.7196,
        longitude: 75.8577,
        provider: 'mock',
      }),
    };
    const whatsappMessageService = {
      sendTextReply: vi.fn().mockResolvedValue({}),
    };
    const service = new WhatsAppLocationMessageService(
      locationProvider,
      new NearestMandiService(),
      new LocationResolutionService(),
      contextStore,
      {
        respond: vi.fn(),
      },
      whatsappMessageService,
    );

    await service.processLocationMessage(locationMessage, {
      requestId: 'request-1',
      contextKey: 'context-1',
    });

    expect(contextStore.get('context-1')?.preferredLocation).toMatchObject({
      market: 'Indore',
      district: 'Indore',
      state: 'Madhya Pradesh',
      source: 'WHATSAPP_LOCATION',
    });
    const firstCall = whatsappMessageService.sendTextReply.mock
      .calls[0]?.[0] as SendTextReplyInput | undefined;

    expect(firstCall).toMatchObject({
      to: '919876543210',
      incomingMessageId: 'wamid.fake-location-1',
    });
    expect(firstCall?.replyText).toContain('Kis fasal');
  });
});
