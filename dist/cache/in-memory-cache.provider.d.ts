import type { AsyncCacheProvider, CacheEntry, CacheSetOptions, CacheStats } from './async-cache.types.js';
export declare class InMemoryCacheProvider implements AsyncCacheProvider {
    private readonly maxEntries;
    private readonly entries;
    private readonly stats;
    private inFlightCount;
    constructor(maxEntries: number);
    get<TValue>(key: string): Promise<CacheEntry<TValue> | null>;
    set<TValue>(key: string, value: TValue, options: CacheSetOptions): Promise<void>;
    delete(key: string): Promise<boolean>;
    has(key: string): Promise<boolean>;
    clearByPrefix(prefix: string): Promise<number>;
    clear(): Promise<void>;
    getStats(): Promise<CacheStats>;
    setInFlightCount(count: number): void;
    private evictOverflow;
    private evictExpired;
}
