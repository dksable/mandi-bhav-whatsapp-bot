import { LOCATION_STOPWORDS } from '../data/location-stopwords.js';
import { containsDevanagari, titleCaseLatin, } from '../normalisers/text.normaliser.js';
import { env } from '../config/env.js';
import { locationMatcherService } from '../modules/smart-search/services/location-matcher.service.js';
import { LocationResolutionService } from '../services/location-resolution.service.js';
const MARKET_WORDS = ['mandi', 'market', 'मंडी'];
const LOCATION_PREPOSITIONS = [
    'in',
    'at',
    'me',
    'mein',
    'में',
    'near',
    'district',
    'jila',
    'जिला',
    'जिले',
];
const locationResolutionService = new LocationResolutionService();
const cleanLocation = (value) => {
    const words = value
        .trim()
        .split(' ')
        .filter((word) => word.length > 0 && !LOCATION_STOPWORDS.has(word));
    if (words.length === 0) {
        return null;
    }
    return words.join(' ');
};
const displayLocation = (value) => containsDevanagari(value) ? value : titleCaseLatin(value);
const extractBeforeMarketWord = (normalisedMessage) => {
    const tokens = normalisedMessage.split(' ');
    for (let index = 0; index < tokens.length; index += 1) {
        if (!MARKET_WORDS.includes(tokens[index] ?? '')) {
            continue;
        }
        const previous = tokens[index - 1];
        if (previous !== undefined && !LOCATION_STOPWORDS.has(previous)) {
            return previous;
        }
    }
    return null;
};
const extractAfterPreposition = (normalisedMessage) => {
    const tokens = normalisedMessage.split(' ');
    for (let index = 0; index < tokens.length; index += 1) {
        if (!LOCATION_PREPOSITIONS.includes(tokens[index] ?? '')) {
            continue;
        }
        const next = tokens[index + 1];
        if (next !== undefined && !LOCATION_STOPWORDS.has(next)) {
            return next;
        }
    }
    return null;
};
export const detectLocation = (normalisedMessage) => {
    if (env.smartSearch.enabled) {
        const smartResolution = locationMatcherService.extractLocationFromMessage(normalisedMessage);
        if (smartResolution.status === 'AMBIGUOUS') {
            return {
                raw: null,
                market: null,
                district: null,
                state: null,
                status: 'AMBIGUOUS',
                candidates: smartResolution.candidates.map((candidate) => ({
                    market: candidate.entity.type === 'MARKET'
                        ? candidate.entity.governmentApiValue
                        : null,
                    district: candidate.entity.district,
                    state: candidate.entity.state,
                    displayName: candidate.entity.canonicalName,
                })),
                requiresMapping: false,
                matchedTerm: null,
                confidenceSignal: 'GENERAL',
            };
        }
        if (smartResolution.selected !== null) {
            const entity = smartResolution.selected.entity;
            return {
                raw: entity.canonicalName,
                market: entity.type === 'MARKET' ? entity.governmentApiValue : null,
                district: entity.type === 'DISTRICT'
                    ? entity.governmentApiValue
                    : entity.district,
                state: entity.type === 'STATE' ? entity.governmentApiValue : entity.state,
                status: 'RESOLVED',
                requiresMapping: false,
                matchedTerm: smartResolution.selected.matchedAlias,
                confidenceSignal: 'KNOWN_ALIAS',
            };
        }
    }
    const resolution = locationResolutionService.resolveTextLocation(normalisedMessage);
    if (resolution.status === 'AMBIGUOUS') {
        return {
            raw: null,
            market: null,
            district: null,
            state: null,
            status: 'AMBIGUOUS',
            candidates: resolution.candidates.map((candidate) => ({
                market: candidate.market,
                district: candidate.district,
                state: candidate.state,
                displayName: candidate.displayName,
            })),
            requiresMapping: false,
            matchedTerm: null,
            confidenceSignal: 'GENERAL',
        };
    }
    if (resolution.selected !== null) {
        return {
            raw: resolution.selected.displayName,
            market: resolution.selected.market,
            district: resolution.selected.district,
            state: resolution.selected.state,
            status: 'RESOLVED',
            requiresMapping: false,
            matchedTerm: resolution.selected.displayName,
            confidenceSignal: 'KNOWN_ALIAS',
        };
    }
    const explicitLocation = extractBeforeMarketWord(normalisedMessage) ??
        extractAfterPreposition(normalisedMessage);
    const cleanedExplicitLocation = explicitLocation !== null ? cleanLocation(explicitLocation) : null;
    if (cleanedExplicitLocation !== null) {
        const explicitResolution = locationResolutionService.resolveTextLocation(cleanedExplicitLocation);
        if (explicitResolution.selected !== null) {
            return {
                raw: cleanedExplicitLocation,
                market: explicitResolution.selected.market,
                district: explicitResolution.selected.district,
                state: explicitResolution.selected.state,
                status: 'RESOLVED',
                requiresMapping: false,
                matchedTerm: cleanedExplicitLocation,
                confidenceSignal: 'KNOWN_ALIAS',
            };
        }
        const output = displayLocation(cleanedExplicitLocation);
        return {
            raw: cleanedExplicitLocation,
            market: output,
            district: null,
            state: null,
            status: 'RESOLVED',
            requiresMapping: containsDevanagari(cleanedExplicitLocation),
            matchedTerm: cleanedExplicitLocation,
            confidenceSignal: 'EXPLICIT_MARKET',
        };
    }
    return {
        raw: null,
        market: null,
        district: null,
        state: null,
        status: 'NOT_FOUND',
        requiresMapping: false,
        matchedTerm: null,
        confidenceSignal: null,
    };
};
//# sourceMappingURL=location.parser.js.map