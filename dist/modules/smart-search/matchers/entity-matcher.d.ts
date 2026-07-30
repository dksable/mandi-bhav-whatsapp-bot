import { type SearchTextNormalizer } from '../normalizers/search-text-normalizer.js';
import type { CanonicalSearchEntity, SearchEntityType, SmartSearchContext, SmartSearchResolution } from '../types/smart-search.types.js';
export declare class EntityMatcher {
    private readonly entityType;
    private readonly normalizer;
    private readonly aliases;
    private readonly cache;
    constructor(entityType: SearchEntityType, entities: CanonicalSearchEntity[], normalizer?: SearchTextNormalizer);
    match(input: string, context?: SmartSearchContext): SmartSearchResolution;
    private toAliases;
    private exactMatches;
    private phoneticMatches;
    private fuzzyMatches;
    private toInputPhrases;
    private rankWithContext;
    private toResolution;
    private isDominantExactMatch;
    private confidenceBand;
}
