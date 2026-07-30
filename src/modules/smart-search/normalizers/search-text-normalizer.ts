import { SMART_SEARCH_STOP_WORDS } from '../constants/smart-search.constants.js';

const NUKTA_NORMALIZATION: Array<[RegExp, string]> = [
  [/क़/gu, 'क'],
  [/ख़/gu, 'ख'],
  [/ग़/gu, 'ग'],
  [/ज़/gu, 'ज'],
  [/ड़/gu, 'ड'],
  [/ढ़/gu, 'ढ'],
  [/फ़/gu, 'फ'],
  [/य़/gu, 'य'],
  [/ज\u093c/gu, 'ज'],
  [/ूँ/gu, 'ूं'],
];

const normalizeRepeatedLetters = (value: string): string =>
  value.replace(/([a-z])\1{2,}/gu, '$1$1');

const normalizeTransliteration = (value: string): string =>
  value
    .replace(/\bsoya\s*bean\b/gu, 'soyabean')
    .replace(/\blasal\s*gaon\b/gu, 'lasalgaon')
    .replace(/\blasal\s*ganv\b/gu, 'lasalgaon')
    .replace(/\bgay\s*ho\b/gu, 'gehu')
    .replace(/\bpiyas\b/gu, 'piyaz');

export class SearchTextNormalizer {
  public normalize(input: string): string {
    const unicodeNormalized = input.normalize('NFKC');
    const lower = unicodeNormalized.toLowerCase().trim();
    const punctuationNormalized = lower
      .replace(/[’‘`´]/gu, "'")
      .replace(/[‐‑‒–—―-]/gu, ' ')
      .replace(/[^\p{L}\p{M}\p{N}\s']/gu, ' ');
    const hindiNormalized = NUKTA_NORMALIZATION.reduce(
      (current, [pattern, replacement]) =>
        current.replace(pattern, replacement),
      punctuationNormalized,
    );

    return normalizeTransliteration(
      normalizeRepeatedLetters(hindiNormalized).replace(/\s+/gu, ' ').trim(),
    );
  }

  public cleanForCandidateExtraction(input: string): string {
    return this.normalize(input)
      .split(' ')
      .filter(
        (token) => token.length > 0 && !SMART_SEARCH_STOP_WORDS.has(token),
      )
      .join(' ');
  }

  public phoneticKey(input: string): string {
    return this.normalize(input)
      .replace(/aa/gu, 'a')
      .replace(/ee/gu, 'i')
      .replace(/oo/gu, 'u')
      .replace(/ph/gu, 'f')
      .replace(/bh/gu, 'b')
      .replace(/[vw]/gu, 'v')
      .replace(/n\b/gu, '')
      .replace(/([bcdfghjklmnpqrstvwxyz])\1+/gu, '$1');
  }
}

export const searchTextNormalizer = new SearchTextNormalizer();
