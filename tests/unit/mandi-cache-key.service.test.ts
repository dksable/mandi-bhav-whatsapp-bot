import { describe, expect, it } from 'vitest';
import { buildMandiCacheKey } from '../../src/services/mandi-cache-key.service.js';

describe('buildMandiCacheKey', () => {
  it('creates the same key for canonical commodity aliases and market aliases', () => {
    const aliasKey = buildMandiCacheKey({
      commodity: 'gehu',
      market: 'indoor',
      state: 'mp',
      limit: 10,
      offset: 0,
    });
    const canonicalKey = buildMandiCacheKey({
      commodity: 'Wheat',
      market: 'Indore',
      state: 'Madhya Pradesh',
      limit: 10,
      offset: 0,
    });

    expect(aliasKey).toBe(canonicalKey);
  });

  it('includes pagination and all relevant filters', () => {
    const firstKey = buildMandiCacheKey({
      commodity: 'Onion',
      district: 'Nashik',
      variety: 'Red',
      grade: 'FAQ',
      limit: 10,
      offset: 0,
    });
    const secondKey = buildMandiCacheKey({
      commodity: 'Onion',
      district: 'Nashik',
      variety: 'Red',
      grade: 'FAQ',
      limit: 10,
      offset: 10,
    });

    expect(firstKey).toContain('commodity=onion');
    expect(firstKey).toContain('district=nashik');
    expect(firstKey).toContain('limit=10');
    expect(firstKey).toContain('offset=0');
    expect(secondKey).toContain('offset=10');
    expect(firstKey).not.toBe(secondKey);
  });
});
