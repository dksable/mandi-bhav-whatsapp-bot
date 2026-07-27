import {
  whatsappWebhookSchema,
  type WhatsAppWebhookPayload,
} from '../schemas/whatsapp-webhook.schema.js';
import type {
  IncomingWhatsAppMessage,
  ParsedWhatsAppWebhookEvent,
  WhatsAppMessageStatus,
} from '../types/whatsapp.types.js';

const isValidMessageId = (messageId: string): boolean =>
  /^wamid\.[A-Za-z0-9._-]+$/.test(messageId);

export const parseWhatsAppWebhook = (
  payload: unknown,
): ParsedWhatsAppWebhookEvent => {
  const parsedPayload = whatsappWebhookSchema.safeParse(payload);

  if (!parsedPayload.success) {
    throw new Error('Malformed WhatsApp webhook payload');
  }

  return extractWhatsAppEvents(parsedPayload.data);
};

const extractWhatsAppEvents = (
  payload: WhatsAppWebhookPayload,
): ParsedWhatsAppWebhookEvent => {
  const messages: IncomingWhatsAppMessage[] = [];
  const statuses: WhatsAppMessageStatus[] = [];

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;

      if (!value) {
        continue;
      }

      const phoneNumberId = value.metadata?.phone_number_id ?? null;

      for (const message of value.messages ?? []) {
        if (!isValidMessageId(message.id)) {
          continue;
        }

        const text = message.text?.body?.trim() ?? null;

        if (message.type === 'text' && (!text || text.length === 0)) {
          continue;
        }

        messages.push({
          messageId: message.id,
          from: message.from,
          timestamp: message.timestamp,
          type: message.type,
          text: message.type === 'text' ? text : null,
          phoneNumberId,
        });
      }

      for (const status of value.statuses ?? []) {
        statuses.push({
          messageId: status.id,
          status: status.status,
          timestamp: status.timestamp,
          recipientId: status.recipient_id ?? null,
          errorCode:
            status.errors?.[0]?.code !== undefined
              ? String(status.errors[0].code)
              : null,
        });
      }
    }
  }

  return { messages, statuses };
};
