import { describe, expect, it, vi } from 'vitest';
import { MandiGovService } from '../../src/services/mandi-gov.service.js';
import type { MandiPricesResult } from '../../src/types/mandi.types.js';

const mandiResult: MandiPricesResult = {
  query: {
    commodity: 'Wheat',
    market: 'Indore',
    state: 'Madhya Pradesh',
  },
  count: 1,
  prices: [
    {
      state: 'Madhya Pradesh',
      district: 'Indore',
      market: 'Indore',
      commodity: 'Wheat',
      variety: 'Lokwan',
      grade: 'FAQ',
      arrivalDate: '27/07/2026',
      minimumPrice: 2350,
      maximumPrice: 2520,
      modalPrice: 2440,
      unit: 'INR_PER_QUINTAL',
      source: 'DATA_GOV_IN',
    },
  ],
  limit: 10,
  offset: 0,
  cache: 'MISS',
  fetchedAt: '2026-07-27T00:00:00.000Z',
};

describe('MandiGovService', () => {
  it('normalizes prices to the government endpoint DTO', async () => {
    const mandiService = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult),
    };
    const service = new MandiGovService(mandiService);

    const result = await service.searchCommodity(
      'Wheat',
      'Madhya Pradesh',
      undefined,
      'Indore',
      { requestId: 'request-1' },
      10,
      0,
    );

    expect(result.prices[0]).toEqual({
      commodity: 'Wheat',
      variety: 'Lokwan',
      market: 'Indore',
      district: 'Indore',
      state: 'Madhya Pradesh',
      price: {
        min: 2350,
        max: 2520,
        modal: 2440,
      },
      arrivalDate: '27/07/2026',
      grade: 'FAQ',
    });
  });

  it('passes market filters to the underlying mandi service', async () => {
    const mandiService = {
      getMandiPrices: vi.fn().mockResolvedValue({
        ...mandiResult,
        prices: [],
      } satisfies MandiPricesResult),
    };
    const service = new MandiGovService(mandiService);

    await service.getMarketPrices(
      'Indore',
      'Madhya Pradesh',
      { requestId: 'request-1' },
      25,
      5,
    );

    expect(mandiService.getMandiPrices).toHaveBeenCalledWith(
      {
        market: 'Indore',
        state: 'Madhya Pradesh',
        limit: 25,
        offset: 5,
      },
      { requestId: 'request-1' },
    );
  });
});
