import { describe, expect, it, vi } from 'vitest';
import { MemoryCache } from '../../src/cache/memoryCache.js';

describe('MemoryCache', () => {
  it('returns stored values until the ttl expires', () => {
    vi.useFakeTimers();
    const cache = new MemoryCache<string>(1_000, 10);

    cache.set('smart-search:commodity:onion', 'Onion');

    expect(cache.get('smart-search:commodity:onion')).toBe('Onion');

    vi.advanceTimersByTime(1_001);

    expect(cache.get('smart-search:commodity:onion')).toBeNull();

    vi.useRealTimers();
  });

  it('evicts the least recently used entry when the cache is full', () => {
    const cache = new MemoryCache<string>(60_000, 2);

    cache.set('a', 'A');
    cache.set('b', 'B');
    expect(cache.get('a')).toBe('A');

    cache.set('c', 'C');

    expect(cache.get('a')).toBe('A');
    expect(cache.get('b')).toBeNull();
    expect(cache.get('c')).toBe('C');
  });
});
