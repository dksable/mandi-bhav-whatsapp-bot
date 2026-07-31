const cloneStats = (stats, entryCount, inFlightCount) => ({
    ...stats,
    entryCount,
    inFlightCount,
});
export class InMemoryCacheProvider {
    maxEntries;
    entries = new Map();
    stats = {
        hits: 0,
        misses: 0,
        staleHits: 0,
        sets: 0,
        evictions: 0,
        deletes: 0,
    };
    inFlightCount = 0;
    constructor(maxEntries) {
        this.maxEntries = maxEntries;
    }
    get(key) {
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
        const accessedEntry = {
            ...entry,
            lastAccessedAt: now,
            accessCount: entry.accessCount + 1,
        };
        this.entries.set(key, accessedEntry);
        if (now <= accessedEntry.expiresAt) {
            this.stats.hits += 1;
            return Promise.resolve({
                ...accessedEntry,
                status: 'FRESH',
            });
        }
        this.stats.staleHits += 1;
        return Promise.resolve({
            ...accessedEntry,
            status: 'STALE',
        });
    }
    set(key, value, options) {
        const now = Date.now();
        this.entries.set(key, {
            value,
            createdAt: now,
            expiresAt: now + options.freshTtlSeconds * 1000,
            staleUntil: now + (options.freshTtlSeconds + options.staleTtlSeconds) * 1000,
            lastAccessedAt: now,
            accessCount: 0,
        });
        this.stats.sets += 1;
        this.evictOverflow();
        return Promise.resolve();
    }
    delete(key) {
        const deleted = this.entries.delete(key);
        if (deleted) {
            this.stats.deletes += 1;
        }
        return Promise.resolve(deleted);
    }
    async has(key) {
        return (await this.get(key)) !== null;
    }
    clearByPrefix(prefix) {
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
    clear() {
        const deletedCount = this.entries.size;
        this.entries.clear();
        this.stats.deletes += deletedCount;
        return Promise.resolve();
    }
    getStats() {
        return Promise.resolve(cloneStats(this.stats, this.entries.size, this.inFlightCount));
    }
    setInFlightCount(count) {
        this.inFlightCount = count;
    }
    evictOverflow() {
        this.evictExpired();
        while (this.entries.size > this.maxEntries) {
            const evictionCandidate = [...this.entries.entries()].sort((left, right) => left[1].lastAccessedAt - right[1].lastAccessedAt ||
                left[1].createdAt - right[1].createdAt)[0];
            if (!evictionCandidate) {
                return;
            }
            this.entries.delete(evictionCandidate[0]);
            this.stats.evictions += 1;
        }
    }
    evictExpired() {
        const now = Date.now();
        for (const [key, entry] of this.entries.entries()) {
            if (now > entry.staleUntil) {
                this.entries.delete(key);
                this.stats.evictions += 1;
            }
        }
    }
}
//# sourceMappingURL=in-memory-cache.provider.js.map