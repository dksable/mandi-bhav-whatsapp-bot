export declare enum MessageLanguage {
    HINDI = "HINDI",
    HINGLISH = "HINGLISH",
    ENGLISH = "ENGLISH",
    UNKNOWN = "UNKNOWN"
}
export declare enum MessageIntent {
    MANDI_PRICE = "MANDI_PRICE",
    GREETING = "GREETING",
    HELP = "HELP",
    SET_LOCATION = "SET_LOCATION",
    CLEAR_LOCATION = "CLEAR_LOCATION",
    UNKNOWN = "UNKNOWN"
}
export type MissingField = 'COMMODITY' | 'LOCATION';
export type ParsedLocation = {
    raw: string | null;
    market: string | null;
    district: string | null;
    state: string | null;
    status?: 'RESOLVED' | 'AMBIGUOUS' | 'NOT_FOUND' | undefined;
    candidates?: Array<{
        market: string | null;
        district: string | null;
        state: string | null;
        displayName: string;
    }> | undefined;
    requiresMapping: boolean;
    matchedTerm: string | null;
    confidenceSignal: 'KNOWN_ALIAS' | 'EXPLICIT_MARKET' | 'GENERAL' | null;
};
export type CommodityMatch = {
    commodity: string | null;
    matchedTerm: string | null;
    matchType: 'EXACT' | 'FUZZY' | null;
};
export type IntentMatch = {
    intent: MessageIntent;
    matchedTerm: string | null;
    exact: boolean;
};
export type ParsedMessage = {
    originalMessage: string;
    normalisedMessage: string;
    intent: MessageIntent;
    language: MessageLanguage;
    commodity: string | null;
    market: string | null;
    district: string | null;
    state: string | null;
    rawLocation: string | null;
    locationRequiresMapping: boolean;
    missingFields: MissingField[];
    matchedTerms: {
        intent: string | null;
        commodity: string | null;
        location: string | null;
    };
    confidence: number;
};
export type ParserResponseStatus = 'PARSED' | 'NEEDS_CLARIFICATION' | 'GUIDANCE' | 'UNSUPPORTED_INTENT';
