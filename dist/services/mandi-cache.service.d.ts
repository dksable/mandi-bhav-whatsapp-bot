import type { AsyncCacheProvider, CacheStats } from '../cache/async-cache.types.js';
import type { MandiPricesResult, MandiQuery } from '../types/mandi.types.js';
export type CachePolicy = {
    freshTtlSeconds: number;
    staleTtlSeconds: number;
    cacheEmptyResults: boolean;
};
type ServiceOptions = {
    requestId: string;
};
type FetchFactory = () => Promise<MandiPricesResult>;
export declare const resolveCachePolicy: (query: MandiQuery) => CachePolicy;
export declare class MandiCacheService {
    private readonly cacheProvider;
    private readonly inFlightRequests;
    private readonly hotKeys;
    private readonly latestSuccessfulResults;
    private readonly activeRefreshes;
    private readonly refreshFailureCooldowns;
    private readonly fallbackRefreshCooldowns;
    private refreshTimer;
    constructor(cacheProvider?: AsyncCacheProvider);
    getOrFetch(query: MandiQuery, options: ServiceOptions, factory: FetchFactory): Promise<MandiPricesResult>;
    invalidateLatestPrices(): Promise<number>;
    invalidateCommodity(commodity: string): Promise<number>;
    invalidateMarket(market: string, state?: string): Promise<number>;
    invalidateDistrict(district: string, state?: string): Promise<number>;
    invalidateAllMandiCache(): Promise<void>;
    getStats(): Promise<CacheStats>;
    stopScheduler(): void;
    private getOrCreateInFlightRequest;
    private writeResult;
    private rememberLatestSuccessfulResult;
    private findLatestSuccessfulFallback;
    private registerHotKey;
    private refreshInBackground;
    private refreshFallbackInBackground;
    private refreshKey;
    private startScheduler;
    private refreshHotKeys;
}
export declare const mandiCacheService: MandiCacheService;
export {};
