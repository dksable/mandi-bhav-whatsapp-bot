export declare class MemoryCache<TValue> {
    private readonly ttlMs;
    private readonly maxEntries;
    private readonly entries;
    constructor(ttlMs: number, maxEntries: number);
    get(key: string): TValue | null;
    set(key: string, value: TValue): void;
    clear(): void;
}
