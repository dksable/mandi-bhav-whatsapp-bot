import { describe, expect, it } from 'vitest';
import textMessage from '../fixtures/whatsapp/text-message.json' with { type: 'json' };
import multipleMessages from '../fixtures/whatsapp/multiple-messages.json' with { type: 'json' };
import statusDelivered from '../fixtures/whatsapp/status-delivered.json' with { type: 'json' };
import statusFailed from '../fixtures/whatsapp/status-failed.json' with { type: 'json' };
import unknownEvent from '../fixtures/whatsapp/unknown-event.json' with { type: 'json' };
import unsupportedImage from '../fixtures/whatsapp/unsupported-image.json' with { type: 'json' };
import audioMessage from '../fixtures/whatsapp/audio-message.json' with { type: 'json' };
import locationMessage from '../fixtures/whatsapp/location-message.json' with { type: 'json' };
import { parseWhatsAppWebhook } from '../../src/parsers/whatsapp-webhook.parser.js';

describe('parseWhatsAppWebhook', () => {
  it('extracts one text message', () => {
    const result = parseWhatsAppWebhook(textMessage);

    expect(result.messages).toHaveLength(1);
    expect(result.messages[0]).toMatchObject({
      messageId: 'wamid.fake-text-1',
      text: 'Indore mandi me gehu ka bhav',
      type: 'text',
      phoneNumberId: '1234567890',
    });
  });

  it('extracts multiple messages', () => {
    const result = parseWhatsAppWebhook(multipleMessages);

    expect(result.messages).toHaveLength(2);
  });

  it('extracts message status', () => {
    const result = parseWhatsAppWebhook(statusDelivered);

    expect(result.statuses[0]).toMatchObject({
      messageId: 'wamid.fake-outbound-1',
      status: 'delivered',
      recipientId: '919876543210',
    });
  });

  it('extracts failed status error code safely', () => {
    const result = parseWhatsAppWebhook(statusFailed);

    expect(result.statuses[0]?.errorCode).toBe('131000');
  });

  it('ignores unknown events', () => {
    const result = parseWhatsAppWebhook(unknownEvent);

    expect(result.messages).toEqual([]);
    expect(result.statuses).toEqual([]);
  });

  it('handles unsupported image message', () => {
    const result = parseWhatsAppWebhook(unsupportedImage);

    expect(result.messages[0]).toMatchObject({
      messageId: 'wamid.fake-image-1',
      type: 'image',
      text: null,
    });
  });

  it('extracts audio voice note metadata', () => {
    const result = parseWhatsAppWebhook(audioMessage);

    expect(result.messages[0]).toMatchObject({
      messageId: 'wamid.fake-audio-1',
      type: 'audio',
      mediaId: 'media_123',
      mimeType: 'audio/ogg; codecs=opus',
      sha256: 'fake-sha',
      isVoiceNote: true,
    });
  });

  it('extracts WhatsApp location message coordinates', () => {
    const result = parseWhatsAppWebhook(locationMessage);

    expect(result.messages[0]).toMatchObject({
      messageId: 'wamid.fake-location-1',
      type: 'location',
      latitude: 22.7196,
      longitude: 75.8577,
      name: 'Indore',
      address: 'Indore, Madhya Pradesh',
      phoneNumberId: '1234567890',
    });
  });

  it('rejects audio messages with missing media ID', () => {
    const result = parseWhatsAppWebhook({
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    from: '919876543210',
                    id: 'wamid.missing-audio',
                    timestamp: '1780000000',
                    type: 'audio',
                    audio: {},
                  },
                ],
              },
            },
          ],
        },
      ],
    });

    expect(result.messages).toEqual([]);
  });

  it('ignores blank text messages', () => {
    const result = parseWhatsAppWebhook({
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    from: '919876543210',
                    id: 'wamid.blank',
                    timestamp: '1780000000',
                    type: 'text',
                    text: { body: '   ' },
                  },
                ],
              },
            },
          ],
        },
      ],
    });

    expect(result.messages).toEqual([]);
  });

  it('rejects malformed message structure', () => {
    expect(() =>
      parseWhatsAppWebhook({
        entry: [{ changes: [{ value: { messages: [{ id: 'wamid.bad' }] } }] }],
      }),
    ).toThrow('Malformed WhatsApp webhook payload');
  });
});
