import { env } from '../../../config/env.js';
import { locationEntitiesByType, SMART_LOCATION_ENTITIES, } from '../dictionaries/locations.js';
import { EntityMatcher } from '../matchers/entity-matcher.js';
const notFound = (input) => ({
    status: 'NOT_FOUND',
    selected: null,
    candidates: [],
    originalInput: input,
    normalizedInput: input,
});
export class LocationMatcherService {
    allMatcher = new EntityMatcher('CITY', SMART_LOCATION_ENTITIES);
    marketMatcher = new EntityMatcher('MARKET', locationEntitiesByType('MARKET'));
    districtMatcher = new EntityMatcher('DISTRICT', locationEntitiesByType('DISTRICT'));
    cityMatcher = new EntityMatcher('CITY', locationEntitiesByType('CITY'));
    stateMatcher = new EntityMatcher('STATE', locationEntitiesByType('STATE'));
    matchMarket(input, context = {}) {
        return env.smartSearch.enabled
            ? this.marketMatcher.match(input, context)
            : notFound(input);
    }
    matchDistrict(input, context = {}) {
        return env.smartSearch.enabled
            ? this.districtMatcher.match(input, context)
            : notFound(input);
    }
    matchCity(input, context = {}) {
        return env.smartSearch.enabled
            ? this.cityMatcher.match(input, context)
            : notFound(input);
    }
    matchState(input, context = {}) {
        return env.smartSearch.enabled
            ? this.stateMatcher.match(input, context)
            : notFound(input);
    }
    extractLocationFromMessage(input, context = {}) {
        if (!env.smartSearch.enabled) {
            return notFound(input);
        }
        const typedMatches = [
            ['MARKET', this.matchMarket(input, context)],
            ['DISTRICT', this.matchDistrict(input, context)],
            ['CITY', this.matchCity(input, context)],
            ['STATE', this.matchState(input, context)],
        ];
        const resolved = typedMatches.find(([, resolution]) => resolution.status === 'RESOLVED');
        if (resolved) {
            return resolved[1];
        }
        const ambiguousCandidates = typedMatches.flatMap(([, resolution]) => resolution.status === 'AMBIGUOUS' ? resolution.candidates : []);
        if (ambiguousCandidates.length > 0) {
            return {
                status: 'AMBIGUOUS',
                selected: null,
                candidates: ambiguousCandidates.slice(0, env.smartSearch.maxCandidates),
                originalInput: input,
                normalizedInput: ambiguousCandidates[0]?.matchedInput ?? input,
            };
        }
        return this.allMatcher.match(input, context);
    }
}
export const locationMatcherService = new LocationMatcherService();
//# sourceMappingURL=location-matcher.service.js.map