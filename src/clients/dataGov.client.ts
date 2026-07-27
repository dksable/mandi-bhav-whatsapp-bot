import axios, { AxiosError, type AxiosInstance } from 'axios';
import { env } from '../config/env.js';
import {
  dataGovResponseSchema,
  type DataGovResponse,
} from '../schemas/dataGov-response.schema.js';
import type { MandiQuery } from '../types/mandi.types.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { logger } from '../utils/logger.js';

type DataGovClientOptions = {
  requestId: string;
  query: MandiQuery;
};

type RequestParams = Record<string, string | number>;

const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const MAX_RETRIES = 2;

const delay = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const isRetryableError = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
    return true;
  }

  if (!error.response) {
    return true;
  }

  return RETRYABLE_STATUS_CODES.has(error.response.status);
};

const toExternalServiceError = (error: unknown): ExternalServiceError => {
  if (!axios.isAxiosError(error)) {
    return new ExternalServiceError('BAD_GATEWAY');
  }

  if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
    return new ExternalServiceError('TIMEOUT');
  }

  const statusCode = error.response?.status;

  if (statusCode === 401 || statusCode === 403) {
    return new ExternalServiceError('AUTHENTICATION');
  }

  if (statusCode === 429 || statusCode === 503 || statusCode === 504) {
    return new ExternalServiceError('UNAVAILABLE');
  }

  return new ExternalServiceError('BAD_GATEWAY');
};

export class DataGovClient {
  private readonly httpClient: AxiosInstance;

  public constructor(httpClient?: AxiosInstance) {
    this.httpClient =
      httpClient ??
      axios.create({
        baseURL: env.dataGov.baseUrl,
        timeout: env.dataGov.timeoutMs,
      });
  }

  public async fetchMandiPrices(
    options: DataGovClientOptions,
  ): Promise<DataGovResponse> {
    const params = this.buildParams(options.query);
    const startedAt = Date.now();

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        const response = await this.httpClient.get<unknown>(
          `/${env.dataGov.resourceId}`,
          {
            params,
          },
        );

        const parsedResponse = dataGovResponseSchema.safeParse(response.data);

        if (!parsedResponse.success) {
          logger.error('Invalid data.gov.in response shape', {
            requestId: options.requestId,
            endpoint: '/api/v1/mandi-prices',
            responseTimeMs: Date.now() - startedAt,
          });

          throw new ExternalServiceError('BAD_GATEWAY');
        }

        logger.info('Government mandi API response received', {
          requestId: options.requestId,
          endpoint: '/api/v1/mandi-prices',
          responseTimeMs: Date.now() - startedAt,
          rawRecordCount: parsedResponse.data.records.length,
        });

        return parsedResponse.data;
      } catch (error) {
        if (error instanceof ExternalServiceError) {
          logger.error('Government mandi API failure', {
            requestId: options.requestId,
            endpoint: '/api/v1/mandi-prices',
            category: error.category,
          });

          throw error;
        }

        if (attempt >= MAX_RETRIES || !isRetryableError(error)) {
          const externalError = toExternalServiceError(error);

          logger.error('Government mandi API failure', {
            requestId: options.requestId,
            endpoint: '/api/v1/mandi-prices',
            category: externalError.category,
            statusCode: axios.isAxiosError(error)
              ? error.response?.status
              : undefined,
          });

          throw externalError;
        }

        logger.warn('Retrying government mandi API request', {
          requestId: options.requestId,
          endpoint: '/api/v1/mandi-prices',
          attempt: attempt + 1,
        });

        await delay(100 * 2 ** attempt);
      }
    }

    throw new ExternalServiceError('BAD_GATEWAY');
  }

  private buildParams(query: MandiQuery): RequestParams {
    const params: RequestParams = {
      'api-key': env.dataGov.apiKey,
      format: 'json',
      limit: query.limit,
      offset: query.offset,
    };

    const filterMap = {
      commodity: 'Commodity',
      market: 'Market',
      state: 'State',
      district: 'District',
    } as const;

    for (const [queryField, upstreamField] of Object.entries(filterMap)) {
      const value = query[queryField as keyof typeof filterMap];

      if (typeof value === 'string') {
        params[`filters[${upstreamField}]`] = value.trim();
      }
    }

    return params;
  }
}
