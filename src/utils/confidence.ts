type ConfidenceSignals = {
  intentExact: boolean;
  commodityMatchType: 'EXACT' | 'FUZZY' | null;
  explicitMarketPhrase: boolean;
  knownLocationAlias: boolean;
  generalLocation: boolean;
  languageDetected: boolean;
  missingFieldCount: number;
};

export const calculateParserConfidence = (
  signals: ConfidenceSignals,
): number => {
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
  } else if (signals.generalLocation) {
    score += 0.12;
  }

  if (signals.languageDetected) {
    score += 0.1;
  }

  score -= signals.missingFieldCount * 0.12;

  return Math.max(0, Math.min(1, Number(score.toFixed(2))));
};
