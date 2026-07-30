import type { SmartSearchContext, SmartSearchResolution } from '../types/smart-search.types.js';
export declare class CommodityMatcherService {
    private readonly matcher;
    matchCommodity(input: string, context?: SmartSearchContext): SmartSearchResolution;
    extractCommodityFromMessage(input: string, context?: SmartSearchContext): SmartSearchResolution;
    resolveGovernmentCommodityValue(input: string): string | null;
}
export declare const commodityMatcherService: CommodityMatcherService;
