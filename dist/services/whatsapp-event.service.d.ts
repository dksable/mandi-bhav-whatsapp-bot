import { VoiceMessageService } from './voice-message.service.js';
import { WhatsAppLocationMessageService } from './whatsapp-location-message.service.js';
type WhatsAppEventServiceOptions = {
    requestId: string;
};
type ConversationResponder = {
    respond(message: string, limit: number, options: {
        requestId: string;
        contextKey?: string | undefined;
        phoneNumber?: string | undefined;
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
    private readonly locationMessageService;
    constructor(conversationService?: ConversationResponder, whatsappMessageService?: WhatsAppReplySender, voiceMessageService?: VoiceMessageService, locationMessageService?: WhatsAppLocationMessageService);
    processEvent(payload: unknown, options: WhatsAppEventServiceOptions): Promise<void>;
    private processMessages;
    private processMessage;
    private trySendFallback;
    private logStatuses;
}
export {};
