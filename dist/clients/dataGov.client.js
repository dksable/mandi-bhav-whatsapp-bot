import axios, { AxiosError } from 'axios';
import { env } from '../config/env.js';
import { dataGovResponseSchema, } from '../schemas/dataGov-response.schema.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { logger } from '../utils/logger.js';
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const MAX_RETRIES = 2;
const delay = async (ms) => {
    await new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
};
const isRetryableError = (error) => {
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
const toExternalServiceError = (error) => {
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
    httpClient;
    constructor(httpClient) {
        this.httpClient =
            httpClient ??
                axios.create({
                    baseURL: env.dataGov.baseUrl,
                    timeout: env.dataGov.timeoutMs,
                });
    }
    async fetchMandiPrices(options) {
        const params = this.buildParams(options.query);
        const startedAt = Date.now();
        for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
            try {
                const response = await this.httpClient.get(`/${env.dataGov.resourceId}`, {
                    params,
                });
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
            }
            catch (error) {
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
    buildParams(query) {
        const params = {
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
        };
        for (const [queryField, upstreamField] of Object.entries(filterMap)) {
            const value = query[queryField];
            if (typeof value === 'string') {
                params[`filters[${upstreamField}]`] = value.trim();
            }
        }
        return params;
    }
}
//# sourceMappingURL=dataGov.client.js.map