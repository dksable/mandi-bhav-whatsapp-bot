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
declare class MandiCacheMetricsService {
    private governmentApiCalls;
    private retryAttempts;
    private retrySuccesses;
    private retryFailures;
    private circuitOpens;
    private backgroundRefreshAttempts;
    private backgroundRefreshSuccesses;
    private backgroundRefreshFailures;
    private governmentDurations;
    private cachedDurations;
    recordGovernmentApiCall(durationMs: number): void;
    recordRetryAttempt(): void;
    recordRetrySuccess(): void;
    recordRetryFailure(): void;
    recordCircuitOpen(): void;
    recordBackgroundRefreshAttempt(): void;
    recordBackgroundRefreshSuccess(): void;
    recordBackgroundRefreshFailure(): void;
    recordCachedResponse(durationMs: number): void;
    snapshot(): MandiCacheMetricsSnapshot;
}
export declare const mandiCacheMetricsService: MandiCacheMetricsService;
export {};
