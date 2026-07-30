import { LOCATION_CATALOGUE } from '../data/location-aliases.js';
import { normaliseForDictionaryMatch } from '../normalisers/transliteration.normaliser.js';
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const toCandidate = (location) => ({
    market: location.type === 'MARKET' ? location.canonicalName : null,
    city: location.type === 'CITY' ? location.canonicalName : null,
    district: location.district,
    state: location.state,
    latitude: location.latitude,
    longitude: location.longitude,
    displayName: [location.canonicalName, location.state]
        .filter(Boolean)
        .join(', '),
    source: 'TEXT_MESSAGE',
});
const uniqueCandidates = (candidates) => {
    const seen = new Set();
    const unique = [];
    for (const candidate of candidates) {
        const key = [
            candidate.market,
            candidate.city,
            candidate.district,
            candidate.state,
        ].join('|');
        if (seen.has(key)) {
            continue;
        }
        seen.add(key);
        unique.push(candidate);
    }
    return unique;
};
export class LocationResolutionService {
    resolveTextLocation(text) {
        if (text === null || text.trim().length === 0) {
            return {
                status: 'NOT_FOUND',
                selected: null,
                candidates: [],
            };
        }
        const normalisedText = normaliseForDictionaryMatch(text);
        const matches = [];
        for (const location of LOCATION_CATALOGUE) {
            for (const alias of location.aliases) {
                const normalisedAlias = normaliseForDictionaryMatch(alias);
                const pattern = new RegExp(`(^|\\s)${escapeRegex(normalisedAlias)}(?=\\s|$)`, 'u');
                if (pattern.test(normalisedText)) {
                    matches.push({
                        score: normalisedAlias.length,
                        candidate: toCandidate(location),
                    });
                }
            }
        }
        const candidates = uniqueCandidates(matches
            .sort((left, right) => right.score - left.score)
            .map((match) => match.candidate));
        if (candidates.length === 0) {
            return {
                status: 'NOT_FOUND',
                selected: null,
                candidates: [],
            };
        }
        const best = candidates[0];
        const ambiguousCandidates = candidates.filter((candidate) => candidate.market === best?.market || candidate.city === best?.city);
        if (ambiguousCandidates.length > 1) {
            return {
                status: 'AMBIGUOUS',
                selected: null,
                candidates: ambiguousCandidates,
            };
        }
        return {
            status: 'RESOLVED',
            selected: best ?? null,
            candidates,
        };
    }
    resolveCandidateWithText(candidates, text) {
        const normalised = normaliseForDictionaryMatch(text);
        const matched = candidates.filter((candidate) => [candidate.state, candidate.district, candidate.market, candidate.city]
            .filter((value) => value !== null)
            .some((value) => normaliseForDictionaryMatch(value).includes(normalised)));
        if (matched.length === 1) {
            return {
                status: 'RESOLVED',
                selected: matched[0] ?? null,
                candidates: matched,
            };
        }
        return {
            status: matched.length > 1 ? 'AMBIGUOUS' : 'NOT_FOUND',
            selected: null,
            candidates: matched,
        };
    }
}
//# sourceMappingURL=location-resolution.service.js.map