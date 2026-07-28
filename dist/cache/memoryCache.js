export class MemoryCache {
    ttlMs;
    maxEntries;
    entries = new Map();
    constructor(ttlMs, maxEntries) {
        this.ttlMs = ttlMs;
        this.maxEntries = maxEntries;
    }
    get(key) {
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
    set(key, value) {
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
    clear() {
        this.entries.clear();
    }
}
//# sourceMappingURL=memoryCache.js.map