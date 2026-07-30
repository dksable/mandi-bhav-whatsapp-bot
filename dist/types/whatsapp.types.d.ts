export type IncomingWhatsAppTextMessage = {
    messageId: string;
    from: string;
    timestamp: string;
    type: 'text';
    text: string;
    phoneNumberId: string | null;
};
export type IncomingWhatsAppAudioMessage = {
    messageId: string;
    from: string;
    timestamp: string;
    type: 'audio';
    mediaId: string;
    mimeType: string | null;
    sha256: string | null;
    isVoiceNote: boolean;
    phoneNumberId: string | null;
};
export type IncomingWhatsAppUnsupportedMessage = {
    messageId: string;
    from: string;
    timestamp: string;
    type: string;
    text: null;
    phoneNumberId: string | null;
};
export type IncomingWhatsAppMessage = IncomingWhatsAppTextMessage | IncomingWhatsAppAudioMessage | IncomingWhatsAppLocationMessage | IncomingWhatsAppUnsupportedMessage;
export type WhatsAppMessageStatus = {
    messageId: string;
    status: string;
    timestamp: string;
    recipientId: string | null;
    errorCode: string | null;
};
export type ParsedWhatsAppWebhookEvent = {
    messages: IncomingWhatsAppMessage[];
    statuses: WhatsAppMessageStatus[];
};
export type WhatsAppSendTextMessageInput = {
    to: string;
    body: string;
    contextMessageId?: string | undefined;
};
export type WhatsAppSendMessageResult = {
    providerMessageId: string | null;
    statusCode: number;
};
import type { IncomingWhatsAppLocationMessage } from './location.types.js';
