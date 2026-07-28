import { MandiService } from './mandi.service.js';
import { env } from '../config/env.js';
const DEFAULT_OFFSET = 0;
const toGovernmentMandiPrice = (price) => ({
    commodity: price.commodity,
    variety: price.variety,
    market: price.market,
    district: price.district,
    state: price.state,
    price: {
        min: price.minimumPrice,
        max: price.maximumPrice,
        modal: price.modalPrice,
    },
    arrivalDate: price.arrivalDate,
    grade: price.grade,
});
const toGovernmentResult = (result) => ({
    ...result,
    prices: result.prices.map(toGovernmentMandiPrice),
});
export class MandiGovService {
    mandiService;
    constructor(mandiService = new MandiService()) {
        this.mandiService = mandiService;
    }
    async getLatestPrices(options, limit = env.dataGov.defaultLimit, offset = DEFAULT_OFFSET) {
        return this.fetchGovernmentPrices({ limit, offset }, options);
    }
    async searchCommodity(commodity, state, district, market, options, limit = env.dataGov.defaultLimit, offset = DEFAULT_OFFSET) {
        return this.fetchGovernmentPrices({
            commodity,
            ...(state !== undefined ? { state } : {}),
            ...(district !== undefined ? { district } : {}),
            ...(market !== undefined ? { market } : {}),
            limit,
            offset,
        }, options);
    }
    async getMarketPrices(market, state, options, limit = env.dataGov.defaultLimit, offset = DEFAULT_OFFSET) {
        return this.fetchGovernmentPrices({
            market,
            ...(state !== undefined ? { state } : {}),
            limit,
            offset,
        }, options);
    }
    async getDistrictPrices(district, state, options, limit = env.dataGov.defaultLimit, offset = DEFAULT_OFFSET) {
        return this.fetchGovernmentPrices({
            district,
            ...(state !== undefined ? { state } : {}),
            limit,
            offset,
        }, options);
    }
    async fetchGovernmentPrices(query, options) {
        const result = await this.mandiService.getMandiPrices(query, options);
        return toGovernmentResult(result);
    }
}
//# sourceMappingURL=mandi-gov.service.js.map