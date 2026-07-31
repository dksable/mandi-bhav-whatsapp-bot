import type {
  AsyncCacheProvider,
  CacheEntry,
  CacheSetOptions,
  CacheStats,
} from './async-cache.types.js';

type StoredCacheEntry = Omit<CacheEntry<unknown>, 'status'>;

const cloneStats = (
  stats: Omit<CacheStats, 'entryCount' | 'inFlightCount'>,
  entryCount: number,
  inFlightCount: number,
): CacheStats => ({
  ...stats,
  entryCount,
  inFlightCount,
});

export class InMemoryCacheProvider implements AsyncCacheProvider {
  private readonly entries = new Map<string, StoredCacheEntry>();
  private readonly stats: Omit<CacheStats, 'entryCount' | 'inFlightCount'> = {
    hits: 0,
    misses: 0,
    staleHits: 0,
    sets: 0,
    evictions: 0,
    deletes: 0,
  };

  private inFlightCount = 0;

  public constructor(private readonly maxEntries: number) {}

  public get<TValue>(key: string): Promise<CacheEntry<TValue> | null> {
    const entry = this.entries.get(key);
    const now = Date.now();

    if (!entry) {
      this.stats.misses += 1;
      return Promise.resolve(null);
    }

    if (now > entry.staleUntil) {
      this.entries.delete(key);
      this.stats.evictions += 1;
      this.stats.misses += 1;
      return Promise.resolve(null);
    }

    const accessedEntry: StoredCacheEntry = {
      ...entry,
      lastAccessedAt: now,
      accessCount: entry.accessCount + 1,
    };

    this.entries.set(key, accessedEntry);

    if (now <= accessedEntry.expiresAt) {
      this.stats.hits += 1;
      return Promise.resolve({
        ...(accessedEntry as CacheEntry<TValue>),
        status: 'FRESH',
      });
    }

    this.stats.staleHits += 1;
    return Promise.resolve({
      ...(accessedEntry as CacheEntry<TValue>),
      status: 'STALE',
    });
  }

  public set<TValue>(
    key: string,
    value: TValue,
    options: CacheSetOptions,
  ): Promise<void> {
    const now = Date.now();

    this.entries.set(key, {
      value,
      createdAt: now,
      expiresAt: now + options.freshTtlSeconds * 1000,
      staleUntil:
        now + (options.freshTtlSeconds + options.staleTtlSeconds) * 1000,
      lastAccessedAt: now,
      accessCount: 0,
    });

    this.stats.sets += 1;
    this.evictOverflow();
    return Promise.resolve();
  }

  public delete(key: string): Promise<boolean> {
    const deleted = this.entries.delete(key);

    if (deleted) {
      this.stats.deletes += 1;
    }

    return Promise.resolve(deleted);
  }

  public async has(key: string): Promise<boolean> {
    return (await this.get(key)) !== null;
  }

  public clearByPrefix(prefix: string): Promise<number> {
    let deletedCount = 0;

    for (const key of this.entries.keys()) {
      if (key.startsWith(prefix)) {
        this.entries.delete(key);
        deletedCount += 1;
      }
    }

    this.stats.deletes += deletedCount;
    return Promise.resolve(deletedCount);
  }

  public clear(): Promise<void> {
    const deletedCount = this.entries.size;
    this.entries.clear();
    this.stats.deletes += deletedCount;
    return Promise.resolve();
  }

  public getStats(): Promise<CacheStats> {
    return Promise.resolve(
      cloneStats(this.stats, this.entries.size, this.inFlightCount),
    );
  }

  public setInFlightCount(count: number): void {
    this.inFlightCount = count;
  }

  private evictOverflow(): void {
    this.evictExpired();

    while (this.entries.size > this.maxEntries) {
      const evictionCandidate = [...this.entries.entries()].sort(
        (left, right) =>
          left[1].lastAccessedAt - right[1].lastAccessedAt ||
          left[1].createdAt - right[1].createdAt,
      )[0];

      if (!evictionCandidate) {
        return;
      }

      this.entries.delete(evictionCandidate[0]);
      this.stats.evictions += 1;
    }
  }

  private evictExpired(): void {
    const now = Date.now();

    for (const [key, entry] of this.entries.entries()) {
      if (now > entry.staleUntil) {
        this.entries.delete(key);
        this.stats.evictions += 1;
      }
    }
  }
}
