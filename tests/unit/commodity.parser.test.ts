import { describe, expect, it } from 'vitest';
import { detectCommodity } from '../../src/parsers/commodity.parser.js';
import { normaliseText } from '../../src/normalisers/text.normaliser.js';

const detect = (text: string): string | null =>
  detectCommodity(normaliseText(text)).commodity;

describe('detectCommodity', () => {
  it.each([
    ['wheat', 'Wheat'],
    ['gehu', 'Wheat'],
    ['गेहूं', 'Wheat'],
    ['soyabean', 'Soybean'],
    ['सोयाबीन', 'Soybean'],
    ['pyaz', 'Onion'],
    ['प्याज', 'Onion'],
    ['aloo', 'Potato'],
    ['आलू', 'Potato'],
    ['सरसों', 'Mustard'],
    ['maize', 'Maize'],
    ['मक्का', 'Maize'],
  ])('detects exact alias %s', (input, expected) => {
    expect(detect(`${input} ka bhav`)).toBe(expected);
  });

  it.each([
    ['gehuu', 'Wheat'],
    ['soyabin', 'Soybean'],
    ['pyaaj', 'Onion'],
    ['tomatto', 'Tomato'],
  ])('detects safe typo %s', (input, expected) => {
    expect(detect(`${input} ka bhav`)).toBe(expected);
  });

  it('does not match short unrelated words', () => {
    expect(detect('abc ka bhav')).toBeNull();
  });

  it('does not match partial words inside another word', () => {
    expect(detect('wheatform price')).toBeNull();
  });

  it('does not match empty text', () => {
    expect(detect('')).toBeNull();
  });
});
