import { describe, expect, it } from 'vitest';
import {
  mandiDistrictQuerySchema,
  mandiLatestQuerySchema,
  mandiMarketQuerySchema,
  mandiQuerySchema,
  mandiSearchQuerySchema,
} from '../../src/schemas/mandi-query.schema.js';

describe('mandiQuerySchema', () => {
  it('accepts commodity only', () => {
    const result = mandiQuerySchema.safeParse({ commodity: ' Wheat ' });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      commodity: 'Wheat',
      limit: 20,
      offset: 0,
    });
  });

  it('accepts market only', () => {
    const result = mandiQuerySchema.safeParse({ market: 'Indore' });

    expect(result.success).toBe(true);
  });

  it('accepts state and district', () => {
    const result = mandiQuerySchema.safeParse({
      state: 'Madhya Pradesh',
      district: 'Indore',
    });

    expect(result.success).toBe(true);
  });

  it('rejects request without filters', () => {
    const result = mandiQuerySchema.safeParse({});

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      'Provide commodity, market, state or district',
    );
  });

  it('rejects empty values', () => {
    const result = mandiQuerySchema.safeParse({ commodity: '   ' });

    expect(result.success).toBe(false);
  });

  it('rejects invalid limit', () => {
    const result = mandiQuerySchema.safeParse({
      commodity: 'Wheat',
      limit: '101',
    });

    expect(result.success).toBe(false);
  });

  it('rejects invalid offset', () => {
    const result = mandiQuerySchema.safeParse({
      commodity: 'Wheat',
      offset: '-1',
    });

    expect(result.success).toBe(false);
  });
});

describe('government mandi endpoint query schemas', () => {
  it('uses configured defaults for latest prices', () => {
    const result = mandiLatestQuerySchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      limit: 10,
      offset: 0,
    });
  });

  it('requires commodity for search', () => {
    const result = mandiSearchQuerySchema.safeParse({ market: 'Indore' });

    expect(result.success).toBe(false);
  });

  it('trims search filters', () => {
    const result = mandiSearchQuerySchema.safeParse({
      commodity: ' Wheat ',
      state: ' Madhya Pradesh ',
      district: ' Indore ',
      market: ' Indore ',
      limit: '5',
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      commodity: 'Wheat',
      state: 'Madhya Pradesh',
      district: 'Indore',
      market: 'Indore',
      limit: 5,
    });
  });

  it('requires market for market endpoint', () => {
    const result = mandiMarketQuerySchema.safeParse({ state: 'Maharashtra' });

    expect(result.success).toBe(false);
  });

  it('requires district for district endpoint', () => {
    const result = mandiDistrictQuerySchema.safeParse({ state: 'Maharashtra' });

    expect(result.success).toBe(false);
  });

  it('rejects limit above 100', () => {
    const result = mandiLatestQuerySchema.safeParse({ limit: 101 });

    expect(result.success).toBe(false);
  });
});
