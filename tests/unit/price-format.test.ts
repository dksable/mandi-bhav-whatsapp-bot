import { describe, expect, it } from 'vitest';
import { formatPrice } from '../../src/utils/price-format.js';
import { MessageLanguage } from '../../src/types/message.types.js';

describe('formatPrice', () => {
  it('uses Indian number formatting', () => {
    expect(formatPrice(2350, MessageLanguage.ENGLISH)).toBe('₹2,350');
  });

  it('preserves valid decimals', () => {
    expect(formatPrice(2520.5, MessageLanguage.ENGLISH)).toBe('₹2,520.5');
  });

  it('returns unavailable label for invalid value', () => {
    expect(formatPrice(Number.NaN, MessageLanguage.ENGLISH)).toBe(
      'Unavailable',
    );
  });
});
