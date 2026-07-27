import {
  LOCATION_ALIASES,
  LOCATION_STOPWORDS,
} from '../data/location-stopwords.js';
import {
  containsDevanagari,
  titleCaseLatin,
} from '../normalisers/text.normaliser.js';
import { normaliseForDictionaryMatch } from '../normalisers/transliteration.normaliser.js';
import type { ParsedLocation } from '../types/message.types.js';

const MARKET_WORDS = ['mandi', 'market', 'मंडी'];
const LOCATION_PREPOSITIONS = ['in', 'at', 'me', 'mein', 'में'];

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const cleanLocation = (value: string): string | null => {
  const words = value
    .trim()
    .split(' ')
    .filter((word) => word.length > 0 && !LOCATION_STOPWORDS.has(word));

  if (words.length === 0) {
    return null;
  }

  return words.join(' ');
};

const displayLocation = (value: string): string =>
  containsDevanagari(value) ? value : titleCaseLatin(value);

const knownLocation = (value: string): string | null => {
  const normalisedValue = normaliseForDictionaryMatch(value);

  for (const location of LOCATION_ALIASES) {
    if (
      location.aliases.some(
        (alias) => normaliseForDictionaryMatch(alias) === normalisedValue,
      )
    ) {
      return location.canonicalName;
    }
  }

  return null;
};

const findKnownLocationInText = (
  normalisedMessage: string,
): { raw: string; canonicalName: string } | null => {
  for (const location of LOCATION_ALIASES) {
    const sortedAliases = [...location.aliases].sort(
      (left, right) => right.length - left.length,
    );

    for (const alias of sortedAliases) {
      const normalisedAlias = normaliseForDictionaryMatch(alias);
      const pattern = new RegExp(
        `(^|\\s)${escapeRegex(normalisedAlias)}(?=\\s|$)`,
        'u',
      );

      if (pattern.test(normalisedMessage)) {
        return {
          raw: normalisedAlias,
          canonicalName: location.canonicalName,
        };
      }
    }
  }

  return null;
};

const extractBeforeMarketWord = (normalisedMessage: string): string | null => {
  const tokens = normalisedMessage.split(' ');

  for (let index = 0; index < tokens.length; index += 1) {
    if (!MARKET_WORDS.includes(tokens[index] ?? '')) {
      continue;
    }

    const previous = tokens[index - 1];

    if (previous !== undefined && !LOCATION_STOPWORDS.has(previous)) {
      return previous;
    }
  }

  return null;
};

const extractAfterPreposition = (normalisedMessage: string): string | null => {
  const tokens = normalisedMessage.split(' ');

  for (let index = 0; index < tokens.length; index += 1) {
    if (!LOCATION_PREPOSITIONS.includes(tokens[index] ?? '')) {
      continue;
    }

    const next = tokens[index + 1];

    if (next !== undefined && !LOCATION_STOPWORDS.has(next)) {
      return next;
    }
  }

  return null;
};

export const detectLocation = (normalisedMessage: string): ParsedLocation => {
  const known = findKnownLocationInText(normalisedMessage);

  if (known !== null) {
    return {
      raw: known.raw,
      market: known.canonicalName,
      district: null,
      state: null,
      requiresMapping: false,
      matchedTerm: known.raw,
      confidenceSignal: 'KNOWN_ALIAS',
    };
  }

  const explicitLocation =
    extractBeforeMarketWord(normalisedMessage) ??
    extractAfterPreposition(normalisedMessage);
  const cleanedExplicitLocation =
    explicitLocation !== null ? cleanLocation(explicitLocation) : null;

  if (cleanedExplicitLocation !== null) {
    const canonicalName = knownLocation(cleanedExplicitLocation);
    const output = canonicalName ?? displayLocation(cleanedExplicitLocation);

    return {
      raw: cleanedExplicitLocation,
      market: output,
      district: null,
      state: null,
      requiresMapping:
        containsDevanagari(cleanedExplicitLocation) && canonicalName === null,
      matchedTerm: cleanedExplicitLocation,
      confidenceSignal:
        canonicalName !== null ? 'KNOWN_ALIAS' : 'EXPLICIT_MARKET',
    };
  }

  return {
    raw: null,
    market: null,
    district: null,
    state: null,
    requiresMapping: false,
    matchedTerm: null,
    confidenceSignal: null,
  };
};
