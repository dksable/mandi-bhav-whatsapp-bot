import type { SmartSearchContext, SmartSearchResolution } from '../types/smart-search.types.js';
export declare class LocationMatcherService {
    private readonly allMatcher;
    private readonly marketMatcher;
    private readonly districtMatcher;
    private readonly cityMatcher;
    private readonly stateMatcher;
    matchMarket(input: string, context?: SmartSearchContext): SmartSearchResolution;
    matchDistrict(input: string, context?: SmartSearchContext): SmartSearchResolution;
    matchCity(input: string, context?: SmartSearchContext): SmartSearchResolution;
    matchState(input: string, context?: SmartSearchContext): SmartSearchResolution;
    extractLocationFromMessage(input: string, context?: SmartSearchContext): SmartSearchResolution;
}
export declare const locationMatcherService: LocationMatcherService;
