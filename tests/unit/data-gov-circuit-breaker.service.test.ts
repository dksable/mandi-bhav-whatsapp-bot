import { describe, expect, it } from 'vitest';
import { ExternalServiceError } from '../../src/errors/external-service-error.js';
import { DataGovCircuitBreaker } from '../../src/services/data-gov-circuit-breaker.service.js';

describe('DataGovCircuitBreaker', () => {
  it('opens after the configured failure threshold and blocks calls', async () => {
    const breaker = new DataGovCircuitBreaker({
      enabled: true,
      failureThreshold: 2,
      failureWindowMs: 60_000,
      openMs: 30_000,
    });
    const operation = (): Promise<string> =>
      Promise.reject(new ExternalServiceError('UNAVAILABLE'));

    await expect(breaker.execute('request-1', operation)).rejects.toThrow(
      ExternalServiceError,
    );
    await expect(breaker.execute('request-2', operation)).rejects.toThrow(
      ExternalServiceError,
    );
    await expect(
      breaker.execute('request-3', () => Promise.resolve('should-not-run')),
    ).rejects.toMatchObject({ category: 'UNAVAILABLE' });

    expect(breaker.getState()).toBe('OPEN');
  });

  it('recovers through a successful half-open probe', async () => {
    const breaker = new DataGovCircuitBreaker({
      enabled: true,
      failureThreshold: 1,
      failureWindowMs: 60_000,
      openMs: 0,
    });

    await expect(
      breaker.execute('request-1', () =>
        Promise.reject(new ExternalServiceError('UNAVAILABLE')),
      ),
    ).rejects.toThrow(ExternalServiceError);

    await expect(
      breaker.execute('request-2', () => Promise.resolve('healthy')),
    ).resolves.toBe('healthy');
    expect(breaker.getState()).toBe('CLOSED');
  });
});
