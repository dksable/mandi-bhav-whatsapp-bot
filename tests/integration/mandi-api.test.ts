import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const mocks = vi.hoisted(() => ({
  axiosGet: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: mocks.axiosGet,
    })),
    isAxiosError: (error: unknown): boolean =>
      typeof error === 'object' &&
      error !== null &&
      'isAxiosError' in error &&
      error.isAxiosError === true,
  },
  AxiosError: {
    ECONNABORTED: 'ECONNABORTED',
  },
}));

const { createApp } = await import('../../src/app.js');
const { clearMandiPriceCache } =
  await import('../../src/services/mandi.service.js');

const successBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    count: z.number(),
    prices: z.array(z.unknown()),
  }),
  meta: z.object({
    cache: z.string(),
  }),
});

const errorBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  errors: z.array(z.object({ field: z.string() })).optional(),
});

const parseBody = (text: string): unknown => JSON.parse(text) as unknown;
const dataGovResourcePath = '/resource/9ef84268-d588-465a-a308-a864a43d0070';

const expectLastDataGovRequest = (
  expectedParams: Record<string, string | number>,
): void => {
  const calls = mocks.axiosGet.mock.calls as Array<
    [string, { params: Record<string, string | number> }]
  >;
  const lastCall = calls.at(-1);

  expect(lastCall?.[0]).toBe(dataGovResourcePath);
  expect(lastCall?.[1].params).toMatchObject(expectedParams);
};

describe('GET /api/v1/mandi-prices', () => {
  beforeEach(() => {
    clearMandiPriceCache();
    mocks.axiosGet.mockReset();
  });

  it('returns HTTP 200 for valid data', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: {
        records: [
          {
            State: 'Madhya Pradesh',
            District: 'Indore',
            Market: 'Indore',
            Commodity: 'Wheat',
            Arrival_Date: '27/07/2026',
            Min_Price: '2350',
            Max_Price: '2520',
            Modal_Price: '2440',
          },
        ],
      },
    });

    const response = await request(createApp())
      .get('/api/v1/mandi-prices')
      .query({ commodity: 'Wheat', market: 'Indore' })
      .expect(200);

    const body = successBodySchema.parse(parseBody(response.text));

    expect(body.success).toBe(true);
    expect(body.data.count).toBe(1);
    expect(body.meta.cache).toBe('MISS');
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('returns HTTP 200 for no results', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });

    const response = await request(createApp())
      .get('/api/v1/mandi-prices')
      .query({ commodity: 'Wheat' })
      .expect(200);

    const body = successBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe(
      'No mandi price data found for the provided filters',
    );
    expect(body.data.prices).toEqual([]);
  });

  it('returns HTTP 400 for invalid query', async () => {
    const response = await request(createApp())
      .get('/api/v1/mandi-prices')
      .expect(400);

    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body).toMatchObject({
      success: false,
      message: 'At least one search filter is required',
    });
    expect(body.errors?.[0]).toMatchObject({
      field: 'query',
    });
  });

  it('returns HTTP 504 for timeout', async () => {
    mocks.axiosGet.mockRejectedValue({
      isAxiosError: true,
      code: 'ECONNABORTED',
    });

    const response = await request(createApp())
      .get('/api/v1/mandi-prices')
      .query({ commodity: 'Wheat' })
      .expect(504);

    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe('Mandi data service timed out');
  });

  it('returns controlled response for upstream failure', async () => {
    mocks.axiosGet.mockRejectedValue({
      isAxiosError: true,
      response: { status: 503 },
    });

    const response = await request(createApp())
      .get('/api/v1/mandi-prices')
      .query({ commodity: 'Wheat' })
      .expect(503);

    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe(
      'Government mandi service temporarily unavailable.',
    );
  });

  it('does not expose API credentials', async () => {
    mocks.axiosGet.mockRejectedValue({
      isAxiosError: true,
      response: { status: 401 },
    });

    const response = await request(createApp())
      .get('/api/v1/mandi-prices')
      .query({ commodity: 'Wheat' })
      .expect(502);

    const body = errorBodySchema.parse(parseBody(response.text));

    expect(JSON.stringify(body)).not.toContain('test-api-key');
    expect(body.message).toBe('Mandi data service authentication failed');
  });
});

describe('GET /api/v1/mandi', () => {
  beforeEach(() => {
    clearMandiPriceCache();
    mocks.axiosGet.mockReset();
  });

  it('returns latest government mandi prices', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: {
        records: [
          {
            state: 'Madhya Pradesh',
            district: 'Indore',
            market: 'Indore',
            commodity: 'Wheat',
            variety: 'Lokwan',
            grade: 'FAQ',
            arrival_date: '27/07/2026',
            min_price: '2350',
            max_price: '2520',
            modal_price: '2440',
          },
        ],
      },
    });

    const response = await request(createApp())
      .get('/api/v1/mandi/latest')
      .query({ limit: 10 })
      .expect(200);

    const body = successBodySchema.parse(parseBody(response.text));

    expect(body.data.count).toBe(1);
    expect(body.data.prices[0]).toMatchObject({
      commodity: 'Wheat',
      price: {
        min: 2350,
        max: 2520,
        modal: 2440,
      },
    });
    expectLastDataGovRequest({
      'api-key': 'test-api-key',
      format: 'json',
      limit: 10,
      offset: 0,
    });
  });

  it('searches by required commodity and optional filters', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });

    await request(createApp())
      .get('/api/v1/mandi/search')
      .query({
        commodity: ' Wheat ',
        state: ' Madhya Pradesh ',
        district: ' Indore ',
        market: ' Indore ',
        limit: 5,
      })
      .expect(200);

    expectLastDataGovRequest({
      'filters[commodity]': 'Wheat',
      'filters[state.keyword]': 'Madhya Pradesh',
      'filters[district]': 'Indore',
      'filters[market]': 'Indore',
      limit: 5,
    });
  });

  it('returns HTTP 400 when search commodity is missing', async () => {
    const response = await request(createApp())
      .get('/api/v1/mandi/search')
      .query({ market: 'Indore' })
      .expect(400);

    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.success).toBe(false);
    expect(body.message).toBe('Invalid query parameters');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('fetches market prices', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });

    await request(createApp())
      .get('/api/v1/mandi/market')
      .query({ market: 'Indore', state: 'Madhya Pradesh' })
      .expect(200);

    expectLastDataGovRequest({
      'filters[market]': 'Indore',
      'filters[state.keyword]': 'Madhya Pradesh',
    });
  });

  it('fetches district prices', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });

    await request(createApp())
      .get('/api/v1/mandi/district')
      .query({ district: 'Indore', state: 'Madhya Pradesh' })
      .expect(200);

    expectLastDataGovRequest({
      'filters[district]': 'Indore',
      'filters[state.keyword]': 'Madhya Pradesh',
    });
  });
});
