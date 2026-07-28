import { MandiService } from './mandi.service.js';
import { type ParsedMessage } from '../types/message.types.js';
type MessageServiceOptions = {
    requestId: string;
};
type GuidanceResult = {
    message: string;
    data: Record<string, unknown>;
    meta?: Record<string, unknown>;
};
type SearchResult = GuidanceResult;
export declare class MessageQueryService {
    private readonly mandiService;
    constructor(mandiService?: MandiService);
    parse(message: string, options: MessageServiceOptions): ParsedMessage;
    search(message: string, limit: number, options: MessageServiceOptions): Promise<SearchResult>;
    private callMandiService;
    private toSearchResult;
}
export {};
