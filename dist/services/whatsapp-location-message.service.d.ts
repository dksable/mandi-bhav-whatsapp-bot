import type { IncomingWhatsAppLocationMessage, LocationProvider } from '../types/location.types.js';
import { type ConversationContextStore } from './conversation-context.store.js';
import { LocationResolutionService } from './location-resolution.service.js';
import { NearestMandiService } from './nearest-mandi.service.js';
type ServiceOptions = {
    requestId: string;
    contextKey: string;
    phoneNumber?: string | undefined;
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
export declare class WhatsAppLocationMessageService {
    private readonly locationProvider;
    private readonly nearestMandiService;
    private readonly locationResolutionService;
    private readonly contextStore;
    private readonly conversationService;
    private readonly whatsappMessageService;
    constructor(locationProvider?: LocationProvider, nearestMandiService?: NearestMandiService, locationResolutionService?: LocationResolutionService, contextStore?: ConversationContextStore, conversationService?: ConversationResponder, whatsappMessageService?: WhatsAppReplySender);
    processLocationMessage(message: IncomingWhatsAppLocationMessage, options: ServiceOptions): Promise<void>;
    private savePreferredLocation;
    private sendReply;
}
export {};
