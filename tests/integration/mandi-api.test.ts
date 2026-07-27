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

    expect(body.message).toBe('Mandi data service is temporarily unavailable');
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
