import { env } from '../config/env.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { logger } from '../utils/logger.js';
import { mandiCacheMetricsService } from './mandi-cache-metrics.service.js';
export class DataGovCircuitBreaker {
    options;
    state = 'CLOSED';
    openedAt = null;
    halfOpenProbeActive = false;
    failures = [];
    constructor(options = {
        enabled: env.dataGovCircuitBreaker.enabled,
        failureThreshold: env.dataGovCircuitBreaker.failureThreshold,
        failureWindowMs: env.dataGovCircuitBreaker.failureWindowSeconds * 1000,
        openMs: env.dataGovCircuitBreaker.openSeconds * 1000,
    }) {
        this.options = options;
    }
    getState() {
        if (this.state === 'OPEN' && this.isOpenWindowElapsed()) {
            return 'HALF_OPEN';
        }
        return this.state;
    }
    async execute(requestId, operation) {
        if (!this.options.enabled) {
            return operation();
        }
        const currentState = this.getState();
        if (currentState === 'OPEN') {
            logger.warn('Government mandi API circuit is open', {
                requestId,
                circuitState: 'OPEN',
            });
            throw new ExternalServiceError('UNAVAILABLE');
        }
        if (currentState === 'HALF_OPEN') {
            if (this.halfOpenProbeActive) {
                throw new ExternalServiceError('UNAVAILABLE');
            }
            this.state = 'HALF_OPEN';
            this.halfOpenProbeActive = true;
        }
        try {
            const result = await operation();
            this.recordSuccess(requestId);
            return result;
        }
        catch (error) {
            this.recordFailure(requestId, error);
            throw error;
        }
        finally {
            this.halfOpenProbeActive = false;
        }
    }
    recordSuccess(requestId) {
        if (this.state === 'HALF_OPEN' || this.state === 'OPEN') {
            logger.info('Government mandi API circuit closed', {
                requestId,
                circuitState: 'CLOSED',
            });
        }
        this.state = 'CLOSED';
        this.openedAt = null;
        this.failures.length = 0;
    }
    recordFailure(requestId, error) {
        const now = Date.now();
        this.failures.push(now);
        this.pruneFailures(now);
        if (this.state === 'HALF_OPEN' ||
            this.failures.length >= this.options.failureThreshold) {
            this.state = 'OPEN';
            this.openedAt = now;
            mandiCacheMetricsService.recordCircuitOpen();
            logger.warn('Government mandi API circuit opened', {
                requestId,
                circuitState: 'OPEN',
                failureCount: this.failures.length,
                category: error instanceof ExternalServiceError ? error.category : 'UNKNOWN',
            });
        }
    }
    pruneFailures(now) {
        const cutoff = now - this.options.failureWindowMs;
        while (this.failures[0] !== undefined && this.failures[0] < cutoff) {
            this.failures.shift();
        }
    }
    isOpenWindowElapsed() {
        return (this.openedAt !== null &&
            Date.now() - this.openedAt >= this.options.openMs);
    }
}
export const dataGovCircuitBreaker = new DataGovCircuitBreaker();
//# sourceMappingURL=data-gov-circuit-breaker.service.js.map