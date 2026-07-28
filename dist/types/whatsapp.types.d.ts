export type IncomingWhatsAppMessage = {
    messageId: string;
    from: string;
    timestamp: string;
    type: string;
    text: string | null;
    phoneNumberId: string | null;
};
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
