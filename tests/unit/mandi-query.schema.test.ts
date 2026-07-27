import { describe, expect, it } from 'vitest';
import { mandiQuerySchema } from '../../src/schemas/mandi-query.schema.js';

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
