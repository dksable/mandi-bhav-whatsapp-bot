import { env } from '../../../config/env.js';
import {
  locationEntitiesByType,
  SMART_LOCATION_ENTITIES,
} from '../dictionaries/locations.js';
import { EntityMatcher } from '../matchers/entity-matcher.js';
import type {
  SearchEntityType,
  SmartSearchContext,
  SmartSearchResolution,
} from '../types/smart-search.types.js';

const notFound = (input: string): SmartSearchResolution => ({
  status: 'NOT_FOUND',
  selected: null,
  candidates: [],
  originalInput: input,
  normalizedInput: input,
});

export class LocationMatcherService {
  private readonly allMatcher = new EntityMatcher(
    'CITY',
    SMART_LOCATION_ENTITIES,
  );
  private readonly marketMatcher = new EntityMatcher(
    'MARKET',
    locationEntitiesByType('MARKET'),
  );
  private readonly districtMatcher = new EntityMatcher(
    'DISTRICT',
    locationEntitiesByType('DISTRICT'),
  );
  private readonly cityMatcher = new EntityMatcher(
    'CITY',
    locationEntitiesByType('CITY'),
  );
  private readonly stateMatcher = new EntityMatcher(
    'STATE',
    locationEntitiesByType('STATE'),
  );

  public matchMarket(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    return env.smartSearch.enabled
      ? this.marketMatcher.match(input, context)
      : notFound(input);
  }

  public matchDistrict(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    return env.smartSearch.enabled
      ? this.districtMatcher.match(input, context)
      : notFound(input);
  }

  public matchCity(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    return env.smartSearch.enabled
      ? this.cityMatcher.match(input, context)
      : notFound(input);
  }

  public matchState(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    return env.smartSearch.enabled
      ? this.stateMatcher.match(input, context)
      : notFound(input);
  }

  public extractLocationFromMessage(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    if (!env.smartSearch.enabled) {
      return notFound(input);
    }

    const typedMatches: Array<[SearchEntityType, SmartSearchResolution]> = [
      ['MARKET', this.matchMarket(input, context)],
      ['DISTRICT', this.matchDistrict(input, context)],
      ['CITY', this.matchCity(input, context)],
      ['STATE', this.matchState(input, context)],
    ];
    const resolved = typedMatches.find(
      ([, resolution]) => resolution.status === 'RESOLVED',
    );

    if (resolved) {
      return resolved[1];
    }

    const ambiguousCandidates = typedMatches.flatMap(([, resolution]) =>
      resolution.status === 'AMBIGUOUS' ? resolution.candidates : [],
    );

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
