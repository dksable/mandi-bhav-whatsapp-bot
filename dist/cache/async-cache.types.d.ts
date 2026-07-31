export type CacheEntryStatus = 'FRESH' | 'STALE';
export type CacheEntry<TValue> = {
    value: TValue;
    createdAt: number;
    expiresAt: number;
    staleUntil: number;
    lastAccessedAt: number;
    accessCount: number;
    status: CacheEntryStatus;
};
export type CacheSetOptions = {
    freshTtlSeconds: number;
    staleTtlSeconds: number;
};
export type CacheStats = {
    hits: number;
    misses: number;
    staleHits: number;
    sets: number;
    evictions: number;
    deletes: number;
    entryCount: number;
    inFlightCount: number;
};
export type AsyncCacheProvider = {
    get<TValue>(key: string): Promise<CacheEntry<TValue> | null>;
    set<TValue>(key: string, value: TValue, options: CacheSetOptions): Promise<void>;
    delete(key: string): Promise<boolean>;
    has(key: string): Promise<boolean>;
    clearByPrefix(prefix: string): Promise<number>;
    clear(): Promise<void>;
    getStats(): Promise<CacheStats>;
    setInFlightCount(count: number): void;
};
