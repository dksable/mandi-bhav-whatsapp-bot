import { commodityMatcherService } from './commodity-matcher.service.js';
import { locationMatcherService } from './location-matcher.service.js';
import type {
  ExtractedSearchEntities,
  SmartSearchAmbiguity,
  SmartSearchContext,
  SmartSearchMatch,
  SmartSearchResolution,
} from '../types/smart-search.types.js';

const resolvedOrNull = (
  resolution: SmartSearchResolution,
): SmartSearchMatch | null => resolution.selected;

export class SmartSearchExtractionService {
  public constructor(
    private readonly commodityMatcher = commodityMatcherService,
    private readonly locationMatcher = locationMatcherService,
  ) {}

  public extract(
    input: string,
    context: SmartSearchContext = {},
  ): ExtractedSearchEntities {
    const commodity = this.commodityMatcher.extractCommodityFromMessage(
      input,
      context,
    );
    const market = this.locationMatcher.matchMarket(input, context);
    const district = this.locationMatcher.matchDistrict(input, context);
    const city = this.locationMatcher.matchCity(input, context);
    const state = this.locationMatcher.matchState(input, context);
    const ambiguities: SmartSearchAmbiguity[] = [];

    for (const [entityType, resolution] of [
      ['COMMODITY', commodity],
      ['MARKET', market],
      ['DISTRICT', district],
      ['CITY', city],
      ['STATE', state],
    ] as const) {
      if (resolution.status === 'AMBIGUOUS') {
        ambiguities.push({
          entityType,
          candidates: resolution.candidates,
        });
      }
    }

    return {
      commodity: resolvedOrNull(commodity),
      market: resolvedOrNull(market),
      district: resolvedOrNull(district),
      city: resolvedOrNull(city),
      state: resolvedOrNull(state),
      ambiguities,
    };
  }
}

export const smartSearchExtractionService = new SmartSearchExtractionService();
