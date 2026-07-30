import type { ExtractedSearchEntities, SmartSearchContext } from '../types/smart-search.types.js';
export declare class SmartSearchExtractionService {
    private readonly commodityMatcher;
    private readonly locationMatcher;
    constructor(commodityMatcher?: import("./commodity-matcher.service.js").CommodityMatcherService, locationMatcher?: import("./location-matcher.service.js").LocationMatcherService);
    extract(input: string, context?: SmartSearchContext): ExtractedSearchEntities;
}
export declare const smartSearchExtractionService: SmartSearchExtractionService;
