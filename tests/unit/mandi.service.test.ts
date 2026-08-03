import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const record = (overrides: Partial<(typeof records)[number]> = {}) => ({
  State: 'Madhya Pradesh',
  District: 'Indore',
  Market: 'Indore',
  Commodity: 'Wheat',
  Variety: 'Lokwan',
  Grade: '',
  Arrival_Date: '30/07/2026',
  Min_Price: '2350',
  Max_Price: '2520',
  Modal_Price: '2440',
  ...overrides,
});

describe('MandiService', () => {
  beforeEach(() => {
    clearMandiPriceCache();
  });

  afterEach(() => {
    vi.useRealTimers();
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

  it('deduplicates concurrent identical cache misses', async () => {
    const client = {
      fetchMandiPrices: vi.fn().mockImplementation(async () => {
        await new Promise((resolve) => {
          setTimeout(resolve, 5);
        });
        return { records };
      }),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    const [firstResult, secondResult] = await Promise.all([
      service.getMandiPrices(query, { requestId: 'request-1' }),
      service.getMandiPrices(query, { requestId: 'request-2' }),
    ]);

    expect(client.fetchMandiPrices).toHaveBeenCalledTimes(1);
    expect(firstResult.cache).toBe('MISS');
    expect(secondResult.cache).toBe('MISS');
  });

  it('returns stale cached data immediately and refreshes in the background', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({ records })
        .mockRejectedValueOnce(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    const firstResult = await service.getMandiPrices(query, {
      requestId: 'request-1',
    });
    vi.setSystemTime(new Date('2026-07-31T00:10:01.000Z'));

    const staleResult = await service.getMandiPrices(query, {
      requestId: 'request-2',
    });
    await vi.runOnlyPendingTimersAsync();

    expect(firstResult.cache).toBe('MISS');
    expect(staleResult.cache).toBe('STALE');
    expect(staleResult.prices).toEqual(firstResult.prices);
    expect(client.fetchMandiPrices).toHaveBeenCalledTimes(2);
  });

  it('uses a short TTL for empty results', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi.fn().mockResolvedValue({ records: [] }),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Imaginary Crop',
      limit: 20,
      offset: 0,
    };

    await service.getMandiPrices(query, { requestId: 'request-1' });
    vi.setSystemTime(new Date('2026-07-31T00:01:01.000Z'));
    await service.getMandiPrices(query, { requestId: 'request-2' });

    expect(client.fetchMandiPrices).toHaveBeenCalledTimes(2);
  });

  it('returns and indexes fresh API response with actual arrival date metadata', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi.fn().mockResolvedValue({
        records: [record({ Arrival_Date: '30/07/2026' })],
      }),
    };
    const service = new MandiService(client);

    const result = await service.getMandiPrices(
      { commodity: 'Wheat', market: 'Indore', limit: 20, offset: 0 },
      { requestId: 'request-fresh' },
    );

    expect(result.cache).toBe('MISS');
    expect(result.data).toMatchObject({
      dataStatus: 'FRESH',
      freshness: 'LATEST_AVAILABLE',
      dataDate: '30/07/2026',
      fallbackReason: null,
    });
  });

  it('returns exact cached fallback after timeout and preserves arrival date', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({
          records: [record({ Arrival_Date: '30/07/2026' })],
        })
        .mockRejectedValue(new ExternalServiceError('TIMEOUT')),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    await service.getMandiPrices(query, { requestId: 'request-1' });
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));
    const fallback = await service.getMandiPrices(query, {
      requestId: 'request-2',
    });

    expect(fallback.cache).toBe('FALLBACK');
    expect(fallback.prices[0]?.arrivalDate).toBe('30/07/2026');
    expect(fallback.data).toMatchObject({
      dataStatus: 'CACHED_FALLBACK',
      freshness: 'LATEST_AVAILABLE',
      dataDate: '30/07/2026',
      fallbackReason: 'API_TIMEOUT',
      fallbackLevel: 'EXACT',
    });
  });

  it('returns exact cached fallback after upstream 503', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({ records: [record()] })
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    await service.getMandiPrices(query, { requestId: 'request-1' });
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));
    const fallback = await service.getMandiPrices(query, {
      requestId: 'request-2',
    });

    expect(fallback.cache).toBe('FALLBACK');
    expect(fallback.data.fallbackReason).toBe('API_UNAVAILABLE');
  });

  it('returns latest cached result when the fresh API returns empty records', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({ records: [record()] })
        .mockResolvedValue({ records: [] }),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    await service.getMandiPrices(query, { requestId: 'request-1' });
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));
    const fallback = await service.getMandiPrices(query, {
      requestId: 'request-2',
    });

    expect(fallback.cache).toBe('FALLBACK');
    expect(fallback.data).toMatchObject({
      dataStatus: 'EMPTY_FALLBACK',
      fallbackReason: 'EMPTY_RESULT',
    });
  });

  it('throws existing service error when no cached fallback exists', async () => {
    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);

    await expect(
      service.getMandiPrices(
        { commodity: 'Wheat', market: 'Indore', limit: 20, offset: 0 },
        { requestId: 'request-no-cache' },
      ),
    ).rejects.toThrow(ExternalServiceError);
  });

  it('does not return fallback older than the configured max age', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({
          records: [record({ Arrival_Date: '20/07/2026' })],
        })
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    await service.getMandiPrices(query, { requestId: 'request-1' });
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));

    await expect(
      service.getMandiPrices(query, { requestId: 'request-2' }),
    ).rejects.toThrow(ExternalServiceError);
  });

  it('prioritizes exact market fallback over district fallback', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({
          records: [record({ Market: 'Sanwer', Modal_Price: '2300' })],
        })
        .mockResolvedValueOnce({
          records: [record({ Market: 'Indore', Modal_Price: '2440' })],
        })
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);

    await service.getMandiPrices(
      { commodity: 'Wheat', district: 'Indore', limit: 20, offset: 0 },
      { requestId: 'request-district' },
    );
    await service.getMandiPrices(
      { commodity: 'Wheat', market: 'Indore', limit: 20, offset: 0 },
      { requestId: 'request-market' },
    );
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));
    const fallback = await service.getMandiPrices(
      { commodity: 'Wheat', market: 'Indore', limit: 20, offset: 0 },
      { requestId: 'request-fallback' },
    );

    expect(fallback.prices[0]?.market).toBe('Indore');
    expect(fallback.data.fallbackLevel).toBe('EXACT');
  });

  it('uses disclosed district fallback when exact market cache is unavailable', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({
          records: [record({ Market: 'Sanwer', Modal_Price: '2300' })],
        })
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);

    await service.getMandiPrices(
      { commodity: 'Wheat', district: 'Indore', limit: 20, offset: 0 },
      { requestId: 'request-district' },
    );
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));
    const fallback = await service.getMandiPrices(
      { commodity: 'Wheat', market: 'Indore', limit: 20, offset: 0 },
      { requestId: 'request-fallback' },
    );

    expect(fallback.prices[0]?.market).toBe('Sanwer');
    expect(fallback.data.fallbackLevel).toBe('DISTRICT');
  });

  it('does not use state fallback by default', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({
          records: [record({ District: 'Bhopal', Market: 'Bhopal' })],
        })
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);

    await service.getMandiPrices(
      { commodity: 'Wheat', state: 'Madhya Pradesh', limit: 20, offset: 0 },
      { requestId: 'request-state' },
    );
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));

    await expect(
      service.getMandiPrices(
        {
          commodity: 'Wheat',
          market: 'Indore',
          state: 'Madhya Pradesh',
          limit: 20,
          offset: 0,
        },
        { requestId: 'request-fallback' },
      ),
    ).rejects.toThrow(ExternalServiceError);
  });

  it('deduplicates fallback background refresh and preserves cached data on failure', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));

    const client = {
      fetchMandiPrices: vi
        .fn()
        .mockResolvedValueOnce({ records: [record()] })
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new MandiService(client);
    const query = {
      commodity: 'Wheat',
      market: 'Indore',
      limit: 20,
      offset: 0,
    };

    await service.getMandiPrices(query, { requestId: 'request-1' });
    vi.setSystemTime(new Date('2026-07-31T00:40:01.000Z'));
    const firstFallback = await service.getMandiPrices(query, {
      requestId: 'request-2',
    });
    await vi.runOnlyPendingTimersAsync();
    const secondFallback = await service.getMandiPrices(query, {
      requestId: 'request-3',
    });

    expect(firstFallback.cache).toBe('FALLBACK');
    expect(secondFallback.prices).toEqual(firstFallback.prices);
    expect(client.fetchMandiPrices).toHaveBeenCalledTimes(3);
  });
});
