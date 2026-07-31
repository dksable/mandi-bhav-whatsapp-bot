export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';
type CircuitBreakerOptions = {
    enabled: boolean;
    failureThreshold: number;
    failureWindowMs: number;
    openMs: number;
};
export declare class DataGovCircuitBreaker {
    private readonly options;
    private state;
    private openedAt;
    private halfOpenProbeActive;
    private readonly failures;
    constructor(options?: CircuitBreakerOptions);
    getState(): CircuitBreakerState;
    execute<TValue>(requestId: string, operation: () => Promise<TValue>): Promise<TValue>;
    private recordSuccess;
    private recordFailure;
    private pruneFailures;
    private isOpenWindowElapsed;
}
export declare const dataGovCircuitBreaker: DataGovCircuitBreaker;
export {};
