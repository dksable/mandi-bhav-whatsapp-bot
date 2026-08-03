import { DATA_SOURCE } from '../config/constants.js';
import { DataGovClient } from '../clients/dataGov.client.js';
import { mapDataGovRecordToMandiPrice } from '../mappers/mandi.mapper.js';
import { mandiCacheService } from './mandi-cache.service.js';
import { logger } from '../utils/logger.js';
import { calculateMandiAgeDays, calculateMandiFreshness, getLatestMandiDataDate, } from '../utils/mandi-freshness.js';
const normalizeSearchQuery = (query) => ({
    ...(query.commodity ? { commodity: query.commodity.trim() } : {}),
    ...(query.market ? { market: query.market.trim() } : {}),
    ...(query.state ? { state: query.state.trim() } : {}),
    ...(query.district ? { district: query.district.trim() } : {}),
    ...(query.variety ? { variety: query.variety.trim() } : {}),
    ...(query.grade ? { grade: query.grade.trim() } : {}),
    limit: query.limit,
    offset: query.offset,
});
const parseArrivalDate = (value) => {
    const trimmed = value.trim();
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
        return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    }
    const indianDateMatch = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(trimmed);
    if (indianDateMatch) {
        return Date.UTC(Number(indianDateMatch[3]), Number(indianDateMatch[2]) - 1, Number(indianDateMatch[1]));
    }
    return null;
};
const exactMatchScore = (actual, expected) => {
    if (!expected) {
        return 0;
    }
    return actual.toLocaleLowerCase('en-IN') ===
        expected.toLocaleLowerCase('en-IN')
        ? 1
        : 0;
};
const sortMandiPrices = (prices, query) => [...prices].sort((left, right) => {
    const leftDate = parseArrivalDate(left.arrivalDate);
    const rightDate = parseArrivalDate(right.arrivalDate);
    if (leftDate !== rightDate) {
        if (leftDate === null) {
            return 1;
        }
        if (rightDate === null) {
            return -1;
        }
        return rightDate - leftDate;
    }
    const leftMarketScore = exactMatchScore(left.market, query.market);
    const rightMarketScore = exactMatchScore(right.market, query.market);
    if (leftMarketScore !== rightMarketScore) {
        return rightMarketScore - leftMarketScore;
    }
    const leftCommodityScore = exactMatchScore(left.commodity, query.commodity);
    const rightCommodityScore = exactMatchScore(right.commodity, query.commodity);
    if (leftCommodityScore !== rightCommodityScore) {
        return rightCommodityScore - leftCommodityScore;
    }
    return (left.state.localeCompare(right.state) ||
        left.district.localeCompare(right.district) ||
        left.market.localeCompare(right.market));
});
export const buildMandiDataMetadata = (prices) => {
    const dataDate = getLatestMandiDataDate(prices);
    return {
        dataStatus: 'FRESH',
        freshness: calculateMandiFreshness(dataDate),
        dataDate,
        fallbackReason: null,
        fallbackLevel: null,
        fallbackAgeDays: calculateMandiAgeDays(dataDate),
    };
};
export class MandiService {
    dataGovClient;
    constructor(dataGovClient = new DataGovClient()) {
        this.dataGovClient = dataGovClient;
    }
    async getMandiPrices(query, options) {
        const normalizedQuery = normalizeSearchQuery(query);
        return mandiCacheService.getOrFetch(normalizedQuery, options, async () => this.fetchAndNormalizeMandiPrices(normalizedQuery, options));
    }
    async fetchAndNormalizeMandiPrices(normalizedQuery, options) {
        const rawResponse = await this.dataGovClient.fetchMandiPrices({
            requestId: options.requestId,
            query: normalizedQuery,
        });
        const validPrices = [];
        for (const record of rawResponse.records) {
            const price = mapDataGovRecordToMandiPrice(record);
            if (price === null) {
                logger.warn('Skipping invalid mandi price record', {
                    requestId: options.requestId,
                    endpoint: '/api/v1/mandi-prices',
                });
                continue;
            }
            validPrices.push(price);
        }
        const prices = sortMandiPrices(validPrices, normalizedQuery);
        const result = {
            query: {
                commodity: normalizedQuery.commodity,
                market: normalizedQuery.market,
                state: normalizedQuery.state,
                district: normalizedQuery.district,
                variety: normalizedQuery.variety,
                grade: normalizedQuery.grade,
            },
            count: prices.length,
            prices,
            limit: normalizedQuery.limit,
            offset: normalizedQuery.offset,
            cache: 'MISS',
            fetchedAt: new Date().toISOString(),
            data: buildMandiDataMetadata(prices),
        };
        logger.info('Mandi prices normalized', {
            requestId: options.requestId,
            endpoint: '/api/v1/mandi-prices',
            rawRecordCount: rawResponse.records.length,
            validRecordCount: prices.length,
            source: DATA_SOURCE.dataGovIn,
            cache: 'MISS',
        });
        return result;
    }
}
export const clearMandiPriceCache = () => {
    void mandiCacheService.invalidateAllMandiCache();
};
//# sourceMappingURL=mandi.service.js.map