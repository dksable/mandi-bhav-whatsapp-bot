import { type ConversationMemoryService } from '../modules/conversation/services/conversation-memory.service.js';
import { type ConversationContextStore } from './conversation-context.store.js';
import { LocationResolutionService } from './location-resolution.service.js';
import { type ConversationResult } from '../types/conversation.types.js';
import type { MandiPricesResult } from '../types/mandi.types.js';
type ConversationServiceOptions = {
    requestId: string;
    contextKey?: string | undefined;
    phoneNumber?: string | undefined;
};
type MandiPriceService = {
    getMandiPrices(query: {
        commodity?: string | undefined;
        market?: string | undefined;
        district?: string | undefined;
        state?: string | undefined;
        limit: number;
        offset: number;
    }, options: {
        requestId: string;
    }): Promise<MandiPricesResult>;
};
export declare class ConversationService {
    private readonly mandiService;
    private readonly contextStore;
    private readonly locationResolutionService;
    private readonly memoryService;
    constructor(mandiService?: MandiPriceService, contextStore?: ConversationContextStore, locationResolutionService?: LocationResolutionService, memoryService?: ConversationMemoryService);
    respond(message: string, limit: number, options: ConversationServiceOptions): Promise<ConversationResult>;
    private applyResolvedMemory;
    private saveMemoryResponse;
    private tryRespondWithContext;
    private mergeParsedMessage;
    private respondToMergedMessage;
    private toPendingContextResult;
    private savePendingContext;
    private saveAmbiguity;
    private savePreferredLocation;
    private clearPendingAfterSearch;
    private toLocationGuidanceResult;
    private callMandiService;
}
export {};
