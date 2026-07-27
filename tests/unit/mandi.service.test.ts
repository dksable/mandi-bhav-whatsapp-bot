import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearMandiPriceCache,
  MandiService,
} from '../../src/services/mandi.service.js';
import { ExternalServiceError } from '../../src/errors/external-service-error.js';

const records = [
  {
    State: 'Madhya Pradesh',
    District: 'Indore',
    Market: 'Other Market',
    Commodity: 'Wheat',
    Variety: '',
    Grade: '',
    Arrival_Date: '26/07/2026',
    Min_Price: '2300',
    Max_Price: '2500',
    Modal_Price: '2400',
  },
  {
    State: 'Madhya Pradesh',
    District: 'Indore',
    Market: 'Indore',
    Commodity: 'Wheat',
    Variety: 'Lokwan',
    Grade: '',
    Arrival_Date: '27/07/2026',
    Min_Price: '2350',
    Max_Price: '2520',
    Modal_Price: '2440',
  },
];

describe('MandiService', () => {
  beforeEach(() => {
    clearMandiPriceCache();
  });

  it('returns normalised records', async () => {
    const client = {
      fetchMandiPrices: vi.fn().mockResolvedValue({ records }),
    };
    const service = new MandiService(client);

    const result = await service.getMandiPrices(
      { commodity: 'Wheat', limit: 20, offset: 0 },
      { requestId: 'request-1' },
    );

    expect(result.count).toBe(2);
    expect(result.prices[0]).toMatchObject({
      market: 'Indore',
      minimumPrice: 2350,
      modalPrice: 2440,
    });
  });

  it('sorts latest data first', async () => {
    const client = {
      fetchMandiPrices: vi.fn().mockResolvedValue({ records }),
    };
    const service = new MandiService(client);

    const result = await service.getMandiPrices(
      { commodity: 'Wheat', market: 'Other Market', limit: 20, offset: 0 },
      { requestId: 'request-1' },
    );

    expect(result.prices[0]?.arrivalDate).toBe('27/07/2026');
  });

  it('returns empty array for no results', async () => {
    const client = {
      fetchMandiPrices: vi.fn().mockResolvedValue({ records: [] }),
    };
    const service = new MandiService(client);

    const result = await service.getMandiPrices(
      { state: 'Maharashtra', limit: 20, offset: 0 },
      { requestId: 'request-1' },
    );

    expect(result.count).toBe(0);
    expect(result.prices).toEqual([]);
  });

  it('uses cache after first successful request', async () => {
    const client = {
      fetchMandiPrices: vi.fn().mockResolvedValue({ records }),
    };
    const service = new MandiService(client);
    const query = { commodity: 'Wheat', limit: 20, offset: 0 };

    const firstResult = await service.getMandiPrices(query, {
      requestId: 'request-1',
    });
    const secondResult = await service.getMandiPrices(query, {
      requestId: 'request-2',
    });

    expect(client.fetchMandiPrices).toHaveBeenCalledTimes(1);
    expect(firstResult.cache).toBe('MISS');
    expect(secondResult.cache).toBe('HIT');
  });

  it('does not cache errors', async () => {
    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockRejectedValueOnce(new ExternalServiceError('UNAVAILABLE'))
        .mockResolvedValueOnce({ records: [] }),
    };
    const service = new MandiService(client);
    const query = { commodity: 'Wheat', limit: 20, offset: 0 };

    await expect(
      service.getMandiPrices(query, { requestId: 'request-1' }),
    ).rejects.toThrow(ExternalServiceError);

    await service.getMandiPrices(query, { requestId: 'request-2' });

    expect(client.fetchMandiPrices).toHaveBeenCalledTimes(2);
  });
});
