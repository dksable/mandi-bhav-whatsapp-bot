const DEVANAGARI_RANGE = '\u0900-\u097F';
const normaliseRepeatedLatinCharacters = (text) => text.replace(/([a-z])\1{2,}/gi, '$1$1');
export const normaliseText = (message) => {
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
export const titleCaseLatin = (value) => value
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
export const containsDevanagari = (value) => /[\u0900-\u097F]/u.test(value);
//# sourceMappingURL=text.normaliser.js.map