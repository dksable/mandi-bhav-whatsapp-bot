import { whatsappWebhookSchema, } from '../schemas/whatsapp-webhook.schema.js';
const isValidMessageId = (messageId) => /^wamid\.[A-Za-z0-9._-]+$/.test(messageId);
const isValidMediaId = (mediaId) => /^[A-Za-z0-9._-]+$/.test(mediaId);
export const parseWhatsAppWebhook = (payload) => {
    const parsedPayload = whatsappWebhookSchema.safeParse(payload);
    if (!parsedPayload.success) {
        throw new Error('Malformed WhatsApp webhook payload');
    }
    return extractWhatsAppEvents(parsedPayload.data);
};
const extractWhatsAppEvents = (payload) => {
    const messages = [];
    const statuses = [];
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
                if (message.type === 'audio') {
                    const mediaId = message.audio?.id?.trim() ?? '';
                    if (!mediaId || !isValidMediaId(mediaId)) {
                        continue;
                    }
                    messages.push({
                        messageId: message.id,
                        from: message.from,
                        timestamp: message.timestamp,
                        type: 'audio',
                        mediaId,
                        mimeType: message.audio?.mime_type?.trim() ?? null,
                        sha256: message.audio?.sha256?.trim() ?? null,
                        isVoiceNote: message.audio?.voice === true,
                        phoneNumberId,
                    });
                    continue;
                }
                if (message.type === 'location') {
                    if (!message.location) {
                        continue;
                    }
                    messages.push({
                        messageId: message.id,
                        from: message.from,
                        timestamp: message.timestamp,
                        type: 'location',
                        latitude: message.location.latitude,
                        longitude: message.location.longitude,
                        name: message.location.name?.trim() ?? null,
                        address: message.location.address?.trim() ?? null,
                        phoneNumberId,
                    });
                    continue;
                }
                const text = message.text?.body?.trim() ?? null;
                if (message.type === 'text' && (!text || text.length === 0)) {
                    continue;
                }
                if (message.type === 'text') {
                    messages.push({
                        messageId: message.id,
                        from: message.from,
                        timestamp: message.timestamp,
                        type: 'text',
                        text: text,
                        phoneNumberId,
                    });
                }
                else {
                    messages.push({
                        messageId: message.id,
                        from: message.from,
                        timestamp: message.timestamp,
                        type: message.type,
                        text: null,
                        phoneNumberId,
                    });
                }
            }
            for (const status of value.statuses ?? []) {
                statuses.push({
                    messageId: status.id,
                    status: status.status,
                    timestamp: status.timestamp,
                    recipientId: status.recipient_id ?? null,
                    errorCode: status.errors?.[0]?.code !== undefined
                        ? String(status.errors[0].code)
                        : null,
                });
            }
        }
    }
    return { messages, statuses };
};
//# sourceMappingURL=whatsapp-webhook.parser.js.map