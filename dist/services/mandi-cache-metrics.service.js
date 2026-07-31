class MandiCacheMetricsService {
    governmentApiCalls = 0;
    retryAttempts = 0;
    retrySuccesses = 0;
    retryFailures = 0;
    circuitOpens = 0;
    backgroundRefreshAttempts = 0;
    backgroundRefreshSuccesses = 0;
    backgroundRefreshFailures = 0;
    governmentDurations = [];
    cachedDurations = [];
    recordGovernmentApiCall(durationMs) {
        this.governmentApiCalls += 1;
        this.governmentDurations.push(durationMs);
    }
    recordRetryAttempt() {
        this.retryAttempts += 1;
    }
    recordRetrySuccess() {
        this.retrySuccesses += 1;
    }
    recordRetryFailure() {
        this.retryFailures += 1;
    }
    recordCircuitOpen() {
        this.circuitOpens += 1;
    }
    recordBackgroundRefreshAttempt() {
        this.backgroundRefreshAttempts += 1;
    }
    recordBackgroundRefreshSuccess() {
        this.backgroundRefreshSuccesses += 1;
    }
    recordBackgroundRefreshFailure() {
        this.backgroundRefreshFailures += 1;
    }
    recordCachedResponse(durationMs) {
        this.cachedDurations.push(durationMs);
    }
    snapshot() {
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
const average = (values) => {
    if (values.length === 0) {
        return 0;
    }
    return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
};
export const mandiCacheMetricsService = new MandiCacheMetricsService();
//# sourceMappingURL=mandi-cache-metrics.service.js.map