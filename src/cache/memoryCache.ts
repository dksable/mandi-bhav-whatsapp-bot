type CacheEntry<TValue> = {
  value: TValue;
  expiresAt: number;
};

export class MemoryCache<TValue> {
  private readonly entries = new Map<string, CacheEntry<TValue>>();

  public constructor(
    private readonly ttlMs: number,
    private readonly maxEntries: number,
  ) {}

  public get(key: string): TValue | null {
    const entry = this.entries.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.entries.delete(key);
      return null;
    }

    this.entries.delete(key);
    this.entries.set(key, entry);

    return entry.value;
  }

  public set(key: string, value: TValue): void {
    this.entries.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });

    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;

      if (oldestKey === undefined) {
        return;
      }

      this.entries.delete(oldestKey);
    }
  }

  public clear(): void {
    this.entries.clear();
  }
}
