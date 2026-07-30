import { describe, expect, it } from 'vitest';
import { commodityMatcherService } from '../../src/modules/smart-search/services/commodity-matcher.service.js';

const expectCommodity = (input: string, canonicalName: string): void => {
  const result = commodityMatcherService.matchCommodity(input);

  expect(result.status).toBe('RESOLVED');
  expect(result.selected?.entity.canonicalName).toBe(canonicalName);
};

describe('CommodityMatcherService', () => {
  it.each([
    ['Onion', 'Onion'],
    ['Onions', 'Onion'],
    ['Pyaaz', 'Onion'],
    ['Pyaj', 'Onion'],
    ['Piyaz', 'Onion'],
    ['Onian', 'Onion'],
    ['प्याज', 'Onion'],
    ['कांदा', 'Onion'],
    ['Gehu', 'Wheat'],
    ['Gehun', 'Wheat'],
    ['Gahu', 'Wheat'],
    ['Wheat', 'Wheat'],
    ['गेहूं', 'Wheat'],
    ['Soyabean', 'Soybean'],
    ['Soybean', 'Soybean'],
    ['Soya bean', 'Soybean'],
    ['Soyabin', 'Soybean'],
    ['सोयाबीन', 'Soybean'],
    ['Tomoto', 'Tomato'],
    ['Aloo', 'Potato'],
    ['Green chilli price', 'Green Chilli'],
  ])('resolves %s to %s', (input, canonicalName) => {
    expectCommodity(input, canonicalName);
  });

  it('returns ambiguity instead of silently choosing chana', () => {
    const result = commodityMatcherService.matchCommodity('Chana ka bhav');

    expect(result.status).toBe('AMBIGUOUS');
    expect(
      result.candidates.map((candidate) => candidate.entity.canonicalName),
    ).toEqual(expect.arrayContaining(['Gram', 'Bengal Gram', 'Green Gram']));
  });

  it('does not silently resolve unsupported low-confidence input', () => {
    const result = commodityMatcherService.matchCommodity('Avacado ka bhav');

    expect(result.status).toBe('NOT_FOUND');
    expect(result.selected).toBeNull();
  });

  it('resolves government commodity value only after canonical match', () => {
    expect(
      commodityMatcherService.resolveGovernmentCommodityValue('Pyaaz'),
    ).toBe('Onion');
  });
});
