const DEVANAGARI_RANGE = '\u0900-\u097F';

const normaliseRepeatedLatinCharacters = (text: string): string =>
  text.replace(/([a-z])\1{2,}/gi, '$1$1');

export const normaliseText = (message: string): string => {
  const normalised = message
    .trim()
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
    .replace(new RegExp(`[^\\S\\r\\n]+`, 'gu'), ' ');

  return normaliseRepeatedLatinCharacters(normalised)
    .replace(new RegExp(`\\s+([${DEVANAGARI_RANGE}])`, 'gu'), ' $1')
    .trim();
};

export const titleCaseLatin = (value: string): string =>
  value
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');

export const containsDevanagari = (value: string): boolean =>
  /[\u0900-\u097F]/u.test(value);
