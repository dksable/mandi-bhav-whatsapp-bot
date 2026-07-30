export type SearchEntityType = 'COMMODITY' | 'MARKET' | 'DISTRICT' | 'CITY' | 'STATE' | 'VARIETY' | 'GRADE';
export type SmartSearchMatchType = 'EXACT_CANONICAL' | 'EXACT_ALIAS' | 'NORMALIZED_ALIAS' | 'KNOWN_TYPO' | 'PHONETIC' | 'FUZZY';
export type SmartSearchStatus = 'RESOLVED' | 'AMBIGUOUS' | 'NOT_FOUND';
export type CanonicalSearchEntity = {
    id: string;
    type: SearchEntityType;
    canonicalName: string;
    normalizedName: string;
    governmentApiValue: string;
    state: string | null;
    district: string | null;
    aliases: string[];
    hindiAliases: string[];
    phoneticAliases: string[];
    commonTypos: string[];
    active: boolean;
};
export type CanonicalLocationEntity = CanonicalSearchEntity & {
    latitude: number | null;
    longitude: number | null;
};
export type SmartSearchMatch = {
    entity: CanonicalSearchEntity;
    score: number;
    matchType: SmartSearchMatchType;
    matchedInput: string;
    matchedAlias: string;
};
export type SmartSearchResolution = {
    status: SmartSearchStatus;
    selected: SmartSearchMatch | null;
    candidates: SmartSearchMatch[];
    originalInput: string;
    normalizedInput: string;
};
export type SmartSearchAmbiguity = {
    entityType: SearchEntityType;
    candidates: SmartSearchMatch[];
};
export type ExtractedSearchEntities = {
    commodity: SmartSearchMatch | null;
    market: SmartSearchMatch | null;
    district: SmartSearchMatch | null;
    city: SmartSearchMatch | null;
    state: SmartSearchMatch | null;
    ambiguities: SmartSearchAmbiguity[];
};
export type SmartSearchContext = {
    state?: string | null;
    district?: string | null;
    market?: string | null;
    preferredLocationState?: string | null;
};
export type PendingSearchClarification = {
    entityType: SearchEntityType;
    candidates: SmartSearchMatch[];
    createdAt: number;
    expiresAt: number;
};
export type DictionaryValidationIssue = {
    code: 'DUPLICATE_ID' | 'EMPTY_CANONICAL_NAME' | 'MISSING_GOVERNMENT_VALUE' | 'DUPLICATE_ALIAS' | 'INVALID_LOCATION_HIERARCHY';
    entityId: string;
    message: string;
};
