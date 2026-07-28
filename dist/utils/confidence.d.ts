type ConfidenceSignals = {
    intentExact: boolean;
    commodityMatchType: 'EXACT' | 'FUZZY' | null;
    explicitMarketPhrase: boolean;
    knownLocationAlias: boolean;
    generalLocation: boolean;
    languageDetected: boolean;
    missingFieldCount: number;
};
export declare const calculateParserConfidence: (signals: ConfidenceSignals) => number;
export {};
