export const calculateParserConfidence = (signals) => {
    let score = 0;
    if (signals.intentExact) {
        score += 0.25;
    }
    if (signals.commodityMatchType === 'EXACT') {
        score += 0.3;
    }
    if (signals.commodityMatchType === 'FUZZY') {
        score += 0.18;
    }
    if (signals.explicitMarketPhrase) {
        score += 0.25;
    }
    if (signals.knownLocationAlias) {
        score += 0.2;
    }
    else if (signals.generalLocation) {
        score += 0.12;
    }
    if (signals.languageDetected) {
        score += 0.1;
    }
    score -= signals.missingFieldCount * 0.12;
    return Math.max(0, Math.min(1, Number(score.toFixed(2))));
};
//# sourceMappingURL=confidence.js.map