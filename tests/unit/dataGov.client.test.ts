import { describe, expect, it, vi } from 'vitest';
import { DataGovClient } from '../../src/clients/dataGov.client.js';
import type { ExternalServiceError } from '../../src/errors/external-service-error.js';

type TestHttpClient = ConstructorParameters<typeof DataGovClient>[0];

const response = {
  status: 200,
  data: {
    records: [
      {
        state: 'Madhya Pradesh',
        district: 'Indore',
        market: 'Indore',
        commodity: 'Wheat',
      },
    ],
  },
};

describe('DataGovClient', () => {
  it('builds official data.gov.in resource params', async () => {
    const httpClient = {
      get: vi.fn().mockResolvedValue(response),
    };
    const client = new DataGovClient(httpClient as TestHttpClient);

    await client.fetchMandiPrices({
      requestId: 'request-1',
      query: {
        commodity: 'Wheat',
        state: 'Madhya Pradesh',
        district: 'Indore',
        market: 'Indore',
        variety: 'Lokwan',
        grade: 'FAQ',
        limit: 10,
        offset: 5,
      },
    });

    expect(httpClient.get).toHaveBeenCalledWith(
      '/resource/9ef84268-d588-465a-a308-a864a43d0070',
      {
        params: {
          'api-key': 'test-api-key',
          format: 'json',
          limit: 10,
          offset: 5,
          'filters[commodity]': 'Wheat',
          'filters[state.keyword]': 'Madhya Pradesh',
          'filters[district]': 'Indore',
          'filters[market]': 'Indore',
          'filters[variety]': 'Lokwan',
          'filters[grade]': 'FAQ',
        },
      },
    );
  });

  it('retries rate-limited requests', async () => {
    const httpClient = {
      get: vi
        .fn()
        .mockRejectedValueOnce({
          isAxiosError: true,
          response: { status: 429 },
        })
        .mockResolvedValueOnce(response),
    };
    const client = new DataGovClient(httpClient as TestHttpClient);

    await client.fetchMandiPrices({
      requestId: 'request-1',
      query: { commodity: 'Wheat', limit: 10, offset: 0 },
    });

    expect(httpClient.get).toHaveBeenCalledTimes(2);
  });

  it('maps repeated upstream unavailability to ExternalServiceError', async () => {
    const httpClient = {
      get: vi.fn().mockRejectedValue({
        isAxiosError: true,
        response: { status: 503 },
      }),
    };
    const client = new DataGovClient(httpClient as TestHttpClient);

    await expect(
      client.fetchMandiPrices({
        requestId: 'request-1',
        query: { commodity: 'Wheat', limit: 10, offset: 0 },
      }),
    ).rejects.toMatchObject({
      category: 'UNAVAILABLE',
      statusCode: 503,
    } satisfies Partial<ExternalServiceError>);

    expect(httpClient.get).toHaveBeenCalledTimes(3);
  });
});
