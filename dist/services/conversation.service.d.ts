import { type ConversationResult } from '../types/conversation.types.js';
import type { MandiPricesResult } from '../types/mandi.types.js';
type ConversationServiceOptions = {
    requestId: string;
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
    constructor(mandiService?: MandiPriceService);
    respond(message: string, limit: number, options: ConversationServiceOptions): Promise<ConversationResult>;
    private callMandiService;
}
export {};
