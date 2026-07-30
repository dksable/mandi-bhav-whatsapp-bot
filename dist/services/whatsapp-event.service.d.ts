import { VoiceMessageService } from './voice-message.service.js';
type WhatsAppEventServiceOptions = {
    requestId: string;
};
type ConversationResponder = {
    respond(message: string, limit: number, options: {
        requestId: string;
    }): Promise<{
        replyText: string;
        language: string;
        status: string;
    }>;
};
type WhatsAppReplySender = {
    sendTextReply(input: {
        to: string;
        replyText: string;
        incomingMessageId?: string | undefined;
    }, options: {
        requestId: string;
    }): Promise<unknown>;
};
export declare class WhatsAppEventService {
    private readonly conversationService;
    private readonly whatsappMessageService;
    private readonly voiceMessageService;
    constructor(conversationService?: ConversationResponder, whatsappMessageService?: WhatsAppReplySender, voiceMessageService?: VoiceMessageService);
    processEvent(payload: unknown, options: WhatsAppEventServiceOptions): Promise<void>;
    private processMessages;
    private processMessage;
    private trySendFallback;
    private logStatuses;
}
export {};
