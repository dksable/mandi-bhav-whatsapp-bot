import { env } from '../config/env.js';
import { DATA_SOURCE } from '../config/constants.js';
import { MemoryCache } from '../cache/memoryCache.js';
import { DataGovClient } from '../clients/dataGov.client.js';
import { mapDataGovRecordToMandiPrice } from '../mappers/mandi.mapper.js';
import type {
  MandiPrice,
  MandiPricesResult,
  MandiQuery,
} from '../types/mandi.types.js';
import { logger } from '../utils/logger.js';

type ServiceOptions = {
  requestId: string;
};

type DataGovPriceClient = {
  fetchMandiPrices(options: { requestId: string; query: MandiQuery }): Promise<{
    records: Array<Record<string, unknown>>;
  }>;
};

const mandiCache = new MemoryCache<MandiPricesResult>(
  env.mandiCache.ttlSeconds * 1000,
  env.mandiCache.maxEntries,
);

const normalizeSearchQuery = (query: MandiQuery): MandiQuery => ({
  ...(query.commodity ? { commodity: query.commodity.trim() } : {}),
  ...(query.market ? { market: query.market.trim() } : {}),
  ...(query.state ? { state: query.state.trim() } : {}),
  ...(query.district ? { district: query.district.trim() } : {}),
  ...(query.variety ? { variety: query.variety.trim() } : {}),
  ...(query.grade ? { grade: query.grade.trim() } : {}),
  limit: query.limit,
  offset: query.offset,
});

const normalizeQueryForCache = (query: MandiQuery): string =>
  JSON.stringify({
    commodity: query.commodity?.toLocaleLowerCase('en-IN') ?? null,
    market: query.market?.toLocaleLowerCase('en-IN') ?? null,
    state: query.state?.toLocaleLowerCase('en-IN') ?? null,
    district: query.district?.toLocaleLowerCase('en-IN') ?? null,
    variety: query.variety?.toLocaleLowerCase('en-IN') ?? null,
    grade: query.grade?.toLocaleLowerCase('en-IN') ?? null,
    limit: query.limit,
    offset: query.offset,
  });

const parseArrivalDate = (value: string): number | null => {
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);

  if (isoMatch) {
    return Date.UTC(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3]),
    );
  }

  const indianDateMatch = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(trimmed);

  if (indianDateMatch) {
    return Date.UTC(
      Number(indianDateMatch[3]),
      Number(indianDateMatch[2]) - 1,
      Number(indianDateMatch[1]),
    );
  }

  return null;
};

const exactMatchScore = (actual: string, expected?: string): number => {
  if (!expected) {
    return 0;
  }

  return actual.toLocaleLowerCase('en-IN') ===
    expected.toLocaleLowerCase('en-IN')
    ? 1
    : 0;
};

const sortMandiPrices = (
  prices: MandiPrice[],
  query: MandiQuery,
): MandiPrice[] =>
  [...prices].sort((left, right) => {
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
    const rightCommodityScore = exactMatchScore(
      right.commodity,
      query.commodity,
    );

    if (leftCommodityScore !== rightCommodityScore) {
      return rightCommodityScore - leftCommodityScore;
    }

    return (
      left.state.localeCompare(right.state) ||
      left.district.localeCompare(right.district) ||
      left.market.localeCompare(right.market)
    );
  });

export class MandiService {
  public constructor(
    private readonly dataGovClient: DataGovPriceClient = new DataGovClient(),
  ) {}

  public async getMandiPrices(
    query: MandiQuery,
    options: ServiceOptions,
  ): Promise<MandiPricesResult> {
    const normalizedQuery = normalizeSearchQuery(query);
    const cacheKey = normalizeQueryForCache(normalizedQuery);

    if (env.mandiCache.enabled) {
      const cachedResult = mandiCache.get(cacheKey);

      if (cachedResult) {
        logger.info('Mandi price cache hit', {
          requestId: options.requestId,
          endpoint: '/api/v1/mandi-prices',
          filters: normalizedQuery,
          cache: 'HIT',
        });

        return {
          ...cachedResult,
          cache: 'HIT',
        };
      }
    }

    logger.info('Mandi price cache miss', {
      requestId: options.requestId,
      endpoint: '/api/v1/mandi-prices',
      filters: normalizedQuery,
      cache: 'MISS',
    });

    const rawResponse = await this.dataGovClient.fetchMandiPrices({
      requestId: options.requestId,
      query: normalizedQuery,
    });

    const validPrices: MandiPrice[] = [];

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
    const result: MandiPricesResult = {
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
    };

    logger.info('Mandi prices normalized', {
      requestId: options.requestId,
      endpoint: '/api/v1/mandi-prices',
      rawRecordCount: rawResponse.records.length,
      validRecordCount: prices.length,
      source: DATA_SOURCE.dataGovIn,
      cache: 'MISS',
    });

    if (env.mandiCache.enabled) {
      mandiCache.set(cacheKey, result);
    }

    return result;
  }
}

export const clearMandiPriceCache = (): void => {
  mandiCache.clear();
};
