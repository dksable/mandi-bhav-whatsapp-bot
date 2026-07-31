export type MandiCacheMetricsSnapshot = {
  governmentApiCalls: number;
  retryAttempts: number;
  retrySuccesses: number;
  retryFailures: number;
  circuitOpens: number;
  backgroundRefreshAttempts: number;
  backgroundRefreshSuccesses: number;
  backgroundRefreshFailures: number;
  averageGovernmentApiDurationMs: number;
  averageCachedResponseDurationMs: number;
};

class MandiCacheMetricsService {
  private governmentApiCalls = 0;
  private retryAttempts = 0;
  private retrySuccesses = 0;
  private retryFailures = 0;
  private circuitOpens = 0;
  private backgroundRefreshAttempts = 0;
  private backgroundRefreshSuccesses = 0;
  private backgroundRefreshFailures = 0;
  private governmentDurations: number[] = [];
  private cachedDurations: number[] = [];

  public recordGovernmentApiCall(durationMs: number): void {
    this.governmentApiCalls += 1;
    this.governmentDurations.push(durationMs);
  }

  public recordRetryAttempt(): void {
    this.retryAttempts += 1;
  }

  public recordRetrySuccess(): void {
    this.retrySuccesses += 1;
  }

  public recordRetryFailure(): void {
    this.retryFailures += 1;
  }

  public recordCircuitOpen(): void {
    this.circuitOpens += 1;
  }

  public recordBackgroundRefreshAttempt(): void {
    this.backgroundRefreshAttempts += 1;
  }

  public recordBackgroundRefreshSuccess(): void {
    this.backgroundRefreshSuccesses += 1;
  }

  public recordBackgroundRefreshFailure(): void {
    this.backgroundRefreshFailures += 1;
  }

  public recordCachedResponse(durationMs: number): void {
    this.cachedDurations.push(durationMs);
  }

  public snapshot(): MandiCacheMetricsSnapshot {
    return {
      governmentApiCalls: this.governmentApiCalls,
      retryAttempts: this.retryAttempts,
      retrySuccesses: this.retrySuccesses,
      retryFailures: this.retryFailures,
      circuitOpens: this.circuitOpens,
      backgroundRefreshAttempts: this.backgroundRefreshAttempts,
      backgroundRefreshSuccesses: this.backgroundRefreshSuccesses,
      backgroundRefreshFailures: this.backgroundRefreshFailures,
      averageGovernmentApiDurationMs: average(this.governmentDurations),
      averageCachedResponseDurationMs: average(this.cachedDurations),
    };
  }
}

const average = (values: number[]): number => {
  if (values.length === 0) {
    return 0;
  }

  return Math.round(
    values.reduce((total, value) => total + value, 0) / values.length,
  );
};

export const mandiCacheMetricsService = new MandiCacheMetricsService();
