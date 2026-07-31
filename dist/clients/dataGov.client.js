import axios, { AxiosError } from 'axios';
import { env } from '../config/env.js';
import { dataGovResponseSchema, } from '../schemas/dataGov-response.schema.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { logger } from '../utils/logger.js';
import { sanitizeUrlForLogging } from '../utils/safe-url.js';
import { mandiCacheMetricsService } from '../services/mandi-cache-metrics.service.js';
const RETRYABLE_STATUS_CODES = new Set([408, 425, 429, 500, 502, 503, 504]);
const normalizeBaseUrl = (baseUrl) => baseUrl.replace(/\/+$/, '').replace(/\/resource$/u, '');
const delay = async (ms) => {
    await new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
};
const parseRetryAfterMs = (value) => {
    if (typeof value !== 'string') {
        return null;
    }
    const seconds = Number(value);
    if (Number.isFinite(seconds)) {
        return Math.max(0, seconds * 1000);
    }
    const dateMs = Date.parse(value);
    if (Number.isFinite(dateMs)) {
        return Math.max(0, dateMs - Date.now());
    }
    return null;
};
const getRetryDelayMs = (error, attempt) => {
    const retryAfterMs = axios.isAxiosError(error)
        ? parseRetryAfterMs(error.response?.headers?.['retry-after'])
        : null;
    if (retryAfterMs !== null) {
        return Math.min(retryAfterMs, env.dataGovRetry.maxDelayMs);
    }
    const exponentialDelay = Math.min(env.dataGovRetry.baseDelayMs * 2 ** attempt, env.dataGovRetry.maxDelayMs);
    if (!env.dataGovRetry.jitter) {
        return exponentialDelay;
    }
    const jitterMs = Math.floor(Math.random() * env.dataGovRetry.baseDelayMs);
    return Math.min(exponentialDelay + jitterMs, env.dataGovRetry.maxDelayMs);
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
                    baseURL: normalizeBaseUrl(env.dataGov.baseUrl),
                    timeout: env.dataGov.timeoutMs,
                });
    }
    async fetchMandiPrices(options) {
        const params = this.buildParams(options.query);
        const resourcePath = `/resource/${env.dataGov.resourceId}`;
        const requestUrl = this.buildLoggableRequestUrl(resourcePath, params);
        const startedAt = Date.now();
        const maxAttempts = env.dataGovRetry.maxAttempts;
        for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
            try {
                logger.info('Government mandi API request started', {
                    requestId: options.requestId,
                    endpoint: '/api/v1/mandi',
                    url: requestUrl,
                    attempt: attempt + 1,
                    maxAttempts,
                });
                const response = await this.httpClient.get(resourcePath, {
                    params,
                });
                const parsedResponse = dataGovResponseSchema.safeParse(response.data);
                if (!parsedResponse.success) {
                    logger.error('Invalid data.gov.in response shape', {
                        requestId: options.requestId,
                        endpoint: '/api/v1/mandi',
                        url: requestUrl,
                        responseTimeMs: Date.now() - startedAt,
                    });
                    throw new ExternalServiceError('BAD_GATEWAY');
                }
                logger.info('Government mandi API response received', {
                    requestId: options.requestId,
                    endpoint: '/api/v1/mandi',
                    url: requestUrl,
                    statusCode: response.status,
                    responseTimeMs: Date.now() - startedAt,
                    rawRecordCount: parsedResponse.data.records.length,
                    retryCount: attempt,
                });
                mandiCacheMetricsService.recordGovernmentApiCall(Date.now() - startedAt);
                if (attempt > 0) {
                    mandiCacheMetricsService.recordRetrySuccess();
                }
                return parsedResponse.data;
            }
            catch (error) {
                if (error instanceof ExternalServiceError) {
                    logger.error('Government mandi API failure', {
                        requestId: options.requestId,
                        endpoint: '/api/v1/mandi',
                        url: requestUrl,
                        category: error.category,
                        responseTimeMs: Date.now() - startedAt,
                    });
                    throw error;
                }
                if (attempt >= maxAttempts - 1 || !isRetryableError(error)) {
                    const externalError = toExternalServiceError(error);
                    if (attempt > 0) {
                        mandiCacheMetricsService.recordRetryFailure();
                    }
                    logger.error('Government mandi API failure', {
                        requestId: options.requestId,
                        endpoint: '/api/v1/mandi',
                        url: requestUrl,
                        category: externalError.category,
                        statusCode: axios.isAxiosError(error)
                            ? error.response?.status
                            : undefined,
                        responseTimeMs: Date.now() - startedAt,
                        retryCount: attempt,
                    });
                    throw externalError;
                }
                const delayMs = getRetryDelayMs(error, attempt);
                mandiCacheMetricsService.recordRetryAttempt();
                logger.warn('Retrying government mandi API request', {
                    requestId: options.requestId,
                    endpoint: '/api/v1/mandi',
                    url: requestUrl,
                    attempt: attempt + 1,
                    nextAttempt: attempt + 2,
                    statusCode: axios.isAxiosError(error)
                        ? error.response?.status
                        : undefined,
                    delayMs,
                });
                await delay(delayMs);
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
            commodity: 'commodity',
            market: 'market',
            state: 'state.keyword',
            district: 'district',
            variety: 'variety',
            grade: 'grade',
        };
        for (const [queryField, upstreamField] of Object.entries(filterMap)) {
            const value = query[queryField];
            if (typeof value === 'string') {
                params[`filters[${upstreamField}]`] = value.trim();
            }
        }
        return params;
    }
    buildLoggableRequestUrl(path, params) {
        const searchParams = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            searchParams.set(key, String(value));
        }
        return sanitizeUrlForLogging(`${path}?${searchParams.toString()}`);
    }
}
//# sourceMappingURL=dataGov.client.js.map