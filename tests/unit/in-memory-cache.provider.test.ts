import { describe, expect, it, vi, afterEach } from 'vitest';
import { InMemoryCacheProvider } from '../../src/cache/in-memory-cache.provider.js';

describe('InMemoryCacheProvider', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns fresh, stale, and expired entries based on TTLs', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-31T00:00:00.000Z'));
    const cache = new InMemoryCacheProvider(10);

    await cache.set('mandi:commodity:wheat', 'cached-value', {
      freshTtlSeconds: 10,
      staleTtlSeconds: 20,
    });

    await expect(
      cache.get<string>('mandi:commodity:wheat'),
    ).resolves.toMatchObject({
      value: 'cached-value',
      status: 'FRESH',
    });

    vi.setSystemTime(new Date('2026-07-31T00:00:11.000Z'));
    await expect(
      cache.get<string>('mandi:commodity:wheat'),
    ).resolves.toMatchObject({
      value: 'cached-value',
      status: 'STALE',
    });

    vi.setSystemTime(new Date('2026-07-31T00:00:31.000Z'));
    await expect(
      cache.get<string>('mandi:commodity:wheat'),
    ).resolves.toBeNull();
  });

  it('deletes by prefix and exposes bounded cache stats', async () => {
    const cache = new InMemoryCacheProvider(2);

    await cache.set('mandi:commodity:wheat', 'Wheat', {
      freshTtlSeconds: 60,
      staleTtlSeconds: 60,
    });
    await cache.set('mandi:market:indore', 'Indore', {
      freshTtlSeconds: 60,
      staleTtlSeconds: 60,
    });
    await cache.set('mandi:district:indore', 'District', {
      freshTtlSeconds: 60,
      staleTtlSeconds: 60,
    });

    await expect(
      cache.get<string>('mandi:commodity:wheat'),
    ).resolves.toBeNull();

    const deleted = await cache.clearByPrefix('mandi:market:');
    const stats = await cache.getStats();

    expect(deleted).toBe(1);
    expect(stats.entryCount).toBe(1);
    expect(stats.evictions).toBeGreaterThanOrEqual(1);
    expect(stats.deletes).toBe(1);
  });
});
