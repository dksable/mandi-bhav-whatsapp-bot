import { env } from '../../../config/env.js';
import { SMART_COMMODITY_ENTITIES } from '../dictionaries/commodities.js';
import { EntityMatcher } from '../matchers/entity-matcher.js';
export class CommodityMatcherService {
    matcher = new EntityMatcher('COMMODITY', SMART_COMMODITY_ENTITIES);
    matchCommodity(input, context = {}) {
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
    extractCommodityFromMessage(input, context = {}) {
        return this.matchCommodity(input, context);
    }
    resolveGovernmentCommodityValue(input) {
        return (this.matchCommodity(input).selected?.entity.governmentApiValue ?? null);
    }
}
export const commodityMatcherService = new CommodityMatcherService();
//# sourceMappingURL=commodity-matcher.service.js.map