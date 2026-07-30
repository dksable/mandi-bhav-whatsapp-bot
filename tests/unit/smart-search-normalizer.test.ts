import { describe, expect, it } from 'vitest';
import { searchTextNormalizer } from '../../src/modules/smart-search/normalizers/search-text-normalizer.js';

describe('SearchTextNormalizer', () => {
  it.each([
    ['PYAaaZ!!!', 'pyaaz'],
    ['Soya-bean', 'soyabean'],
    ['  Indore   mandi me  ', 'indore mandi me'],
    ['गेहूँ', 'गेहूं'],
    ['प्याज़', 'प्याज'],
  ])('normalizes %s', (input, expected) => {
    expect(searchTextNormalizer.normalize(input)).toBe(expected);
  });

  it('removes stop words only for candidate extraction', () => {
    expect(
      searchTextNormalizer.cleanForCandidateExtraction('Indore mandi me'),
    ).toBe('indore');
  });

  it('preserves meaningful multi-word phrases', () => {
    expect(
      searchTextNormalizer.cleanForCandidateExtraction('Green chilli price'),
    ).toBe('green chilli');
  });
});
