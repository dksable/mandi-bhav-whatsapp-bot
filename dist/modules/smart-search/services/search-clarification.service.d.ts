import type { PendingSearchClarification, SearchEntityType, SmartSearchMatch } from '../types/smart-search.types.js';
export declare class SearchClarificationService {
    private readonly pendingByKey;
    savePending(key: string, entityType: SearchEntityType, candidates: SmartSearchMatch[]): PendingSearchClarification;
    resolveSelection(key: string, input: string): SmartSearchMatch | null;
    clear(key: string): void;
}
export declare const searchClarificationService: SearchClarificationService;
