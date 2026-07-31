import { env } from '../config/env.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { logger } from '../utils/logger.js';
import { mandiCacheMetricsService } from './mandi-cache-metrics.service.js';

export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

type CircuitBreakerOptions = {
  enabled: boolean;
  failureThreshold: number;
  failureWindowMs: number;
  openMs: number;
};

export class DataGovCircuitBreaker {
  private state: CircuitBreakerState = 'CLOSED';
  private openedAt: number | null = null;
  private halfOpenProbeActive = false;
  private readonly failures: number[] = [];

  public constructor(
    private readonly options: CircuitBreakerOptions = {
      enabled: env.dataGovCircuitBreaker.enabled,
      failureThreshold: env.dataGovCircuitBreaker.failureThreshold,
      failureWindowMs: env.dataGovCircuitBreaker.failureWindowSeconds * 1000,
      openMs: env.dataGovCircuitBreaker.openSeconds * 1000,
    },
  ) {}

  public getState(): CircuitBreakerState {
    if (this.state === 'OPEN' && this.isOpenWindowElapsed()) {
      return 'HALF_OPEN';
    }

    return this.state;
  }

  public async execute<TValue>(
    requestId: string,
    operation: () => Promise<TValue>,
  ): Promise<TValue> {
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
    } catch (error) {
      this.recordFailure(requestId, error);
      throw error;
    } finally {
      this.halfOpenProbeActive = false;
    }
  }

  private recordSuccess(requestId: string): void {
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

  private recordFailure(requestId: string, error: unknown): void {
    const now = Date.now();
    this.failures.push(now);
    this.pruneFailures(now);

    if (
      this.state === 'HALF_OPEN' ||
      this.failures.length >= this.options.failureThreshold
    ) {
      this.state = 'OPEN';
      this.openedAt = now;
      mandiCacheMetricsService.recordCircuitOpen();

      logger.warn('Government mandi API circuit opened', {
        requestId,
        circuitState: 'OPEN',
        failureCount: this.failures.length,
        category:
          error instanceof ExternalServiceError ? error.category : 'UNKNOWN',
      });
    }
  }

  private pruneFailures(now: number): void {
    const cutoff = now - this.options.failureWindowMs;

    while (this.failures[0] !== undefined && this.failures[0] < cutoff) {
      this.failures.shift();
    }
  }

  private isOpenWindowElapsed(): boolean {
    return (
      this.openedAt !== null &&
      Date.now() - this.openedAt >= this.options.openMs
    );
  }
}

export const dataGovCircuitBreaker = new DataGovCircuitBreaker();
