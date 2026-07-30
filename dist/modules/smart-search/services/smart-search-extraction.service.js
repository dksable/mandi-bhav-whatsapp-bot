import { commodityMatcherService } from './commodity-matcher.service.js';
import { locationMatcherService } from './location-matcher.service.js';
const resolvedOrNull = (resolution) => resolution.selected;
export class SmartSearchExtractionService {
    commodityMatcher;
    locationMatcher;
    constructor(commodityMatcher = commodityMatcherService, locationMatcher = locationMatcherService) {
        this.commodityMatcher = commodityMatcher;
        this.locationMatcher = locationMatcher;
    }
    extract(input, context = {}) {
        const commodity = this.commodityMatcher.extractCommodityFromMessage(input, context);
        const market = this.locationMatcher.matchMarket(input, context);
        const district = this.locationMatcher.matchDistrict(input, context);
        const city = this.locationMatcher.matchCity(input, context);
        const state = this.locationMatcher.matchState(input, context);
        const ambiguities = [];
        for (const [entityType, resolution] of [
            ['COMMODITY', commodity],
            ['MARKET', market],
            ['DISTRICT', district],
            ['CITY', city],
            ['STATE', state],
        ]) {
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
//# sourceMappingURL=smart-search-extraction.service.js.map