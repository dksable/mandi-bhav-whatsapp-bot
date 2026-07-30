import { env } from '../../../config/env.js';
import { SMART_COMMODITY_ENTITIES } from '../dictionaries/commodities.js';
import { EntityMatcher } from '../matchers/entity-matcher.js';
import type {
  SmartSearchContext,
  SmartSearchResolution,
} from '../types/smart-search.types.js';

export class CommodityMatcherService {
  private readonly matcher = new EntityMatcher(
    'COMMODITY',
    SMART_COMMODITY_ENTITIES,
  );

  public matchCommodity(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    return env.smartSearch.enabled
      ? this.matcher.match(input, context)
      : {
          status: 'NOT_FOUND',
          selected: null,
          candidates: [],
          originalInput: input,
          normalizedInput: input,
        };
  }

  public extractCommodityFromMessage(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    return this.matchCommodity(input, context);
  }

  public resolveGovernmentCommodityValue(input: string): string | null {
    return (
      this.matchCommodity(input).selected?.entity.governmentApiValue ?? null
    );
  }
}

export const commodityMatcherService = new CommodityMatcherService();
