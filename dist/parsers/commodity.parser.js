import { COMMODITY_ALIASES } from '../data/commodity-aliases.js';
import { env } from '../config/env.js';
import { commodityMatcherService } from '../modules/smart-search/services/commodity-matcher.service.js';
import { normaliseForDictionaryMatch } from '../normalisers/transliteration.normaliser.js';
const aliasCandidates = COMMODITY_ALIASES.flatMap((entry) => entry.aliases.map((alias) => ({
    canonicalName: entry.canonicalName,
    alias: normaliseForDictionaryMatch(alias),
}))).sort((left, right) => right.alias.length - left.alias.length);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasExactAlias = (text, alias) => {
    const pattern = new RegExp(`(^|\\s)${escapeRegex(alias)}(?=\\s|$)`, 'u');
    return pattern.test(text);
};
const FUZZY_STOPWORDS = new Set([
    'price',
    'rate',
    'bhav',
    'bhaav',
    'daam',
    'mandi',
    'market',
    'today',
    'batao',
]);
const levenshteinDistance = (left, right) => {
    const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
        const current = [leftIndex + 1];
        for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
            const substitutionCost = left[leftIndex] === right[rightIndex] ? 0 : 1;
            current[rightIndex + 1] = Math.min((current[rightIndex] ?? Number.MAX_SAFE_INTEGER) + 1, (previous[rightIndex + 1] ?? Number.MAX_SAFE_INTEGER) + 1, (previous[rightIndex] ?? Number.MAX_SAFE_INTEGER) + substitutionCost);
        }
        previous.splice(0, previous.length, ...current);
    }
    return previous[right.length] ?? Number.MAX_SAFE_INTEGER;
};
export const detectCommodity = (normalisedMessage) => {
    if (env.smartSearch.enabled) {
        const resolution = commodityMatcherService.extractCommodityFromMessage(normalisedMessage);
        if (resolution.selected !== null) {
            return {
                commodity: resolution.selected.entity.governmentApiValue,
                matchedTerm: resolution.selected.matchedAlias,
                matchType: resolution.selected.matchType === 'FUZZY' ? 'FUZZY' : 'EXACT',
            };
        }
        return {
            commodity: null,
            matchedTerm: null,
            matchType: null,
        };
    }
    for (const candidate of aliasCandidates) {
        if (hasExactAlias(normalisedMessage, candidate.alias)) {
            return {
                commodity: candidate.canonicalName,
                matchedTerm: candidate.alias,
                matchType: 'EXACT',
            };
        }
    }
    const tokens = normalisedMessage
        .split(' ')
        .filter((token) => token.length > 3);
    for (const token of tokens) {
        if (FUZZY_STOPWORDS.has(token)) {
            continue;
        }
        for (const candidate of aliasCandidates) {
            if (candidate.alias.length <= 3 || candidate.alias.includes(' ')) {
                continue;
            }
            const distance = levenshteinDistance(token, candidate.alias);
            if (distance === 1) {
                return {
                    commodity: candidate.canonicalName,
                    matchedTerm: candidate.alias,
                    matchType: 'FUZZY',
                };
            }
        }
    }
    return {
        commodity: null,
        matchedTerm: null,
        matchType: null,
    };
};
//# sourceMappingURL=commodity.parser.js.map