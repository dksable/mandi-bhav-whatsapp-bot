import { detectCommodity } from './commodity.parser.js';
import { detectIntent } from './intent.parser.js';
import { detectLanguage } from './language.parser.js';
import { detectLocation } from './location.parser.js';
import { normaliseText } from '../normalisers/text.normaliser.js';
import { MessageIntent, MessageLanguage, } from '../types/message.types.js';
import { calculateParserConfidence } from '../utils/confidence.js';
export const parseMessage = (message) => {
    const originalMessage = message;
    const normalisedMessage = normaliseText(message);
    const language = detectLanguage(normalisedMessage);
    const intentMatch = detectIntent(normalisedMessage);
    const commodityMatch = detectCommodity(normalisedMessage);
    const location = detectLocation(normalisedMessage);
    const missingFields = [];
    if (intentMatch.intent === MessageIntent.MANDI_PRICE) {
        if (commodityMatch.commodity === null) {
            missingFields.push('COMMODITY');
        }
        if (location.market === null &&
            location.district === null &&
            location.state === null) {
            missingFields.push('LOCATION');
        }
    }
    const confidence = calculateParserConfidence({
        intentExact: intentMatch.exact,
        commodityMatchType: commodityMatch.matchType,
        explicitMarketPhrase: location.confidenceSignal === 'EXPLICIT_MARKET',
        knownLocationAlias: location.confidenceSignal === 'KNOWN_ALIAS',
        generalLocation: location.confidenceSignal === 'GENERAL',
        languageDetected: language !== MessageLanguage.UNKNOWN,
        missingFieldCount: missingFields.length,
    });
    return {
        originalMessage,
        normalisedMessage,
        intent: intentMatch.intent,
        language,
        commodity: commodityMatch.commodity,
        market: location.market,
        district: location.district,
        state: location.state,
        rawLocation: location.raw,
        locationRequiresMapping: location.requiresMapping,
        missingFields,
        matchedTerms: {
            intent: intentMatch.matchedTerm,
            commodity: commodityMatch.matchedTerm,
            location: location.matchedTerm,
        },
        confidence,
    };
};
//# sourceMappingURL=message.parser.js.map