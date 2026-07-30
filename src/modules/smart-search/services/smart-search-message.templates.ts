import type { MessageLanguage } from '../../../types/message.types.js';
import type {
  SearchEntityType,
  SmartSearchMatch,
} from '../types/smart-search.types.js';

const quote = (value: string): string => `'${value}'`;

export const formatAutoCorrection = (
  input: string,
  match: SmartSearchMatch,
): string =>
  `${quote(input)} ko ${quote(match.entity.canonicalName)} samjha gaya.`;

export const formatAmbiguousEntity = (
  entityType: SearchEntityType,
  candidates: SmartSearchMatch[],
  _language: MessageLanguage,
): string => {
  const list = candidates
    .map(
      (candidate, index) => `${index + 1}. ${candidate.entity.canonicalName}`,
    )
    .join('\n');

  return `${entityType.toLowerCase()} ke liye ek se zyada options mile:\n\n${list}\n\nKripya exact option select karein.`;
};

export const formatUnsupportedEntity = (
  entityType: SearchEntityType,
  input: string,
): string =>
  `${quote(input)} naam ka ${entityType.toLowerCase()} supported list me nahi mila. Kripya doosra naam ya spelling bhejein.`;

export const formatDidYouMean = (candidate: SmartSearchMatch): string =>
  `Kya aap ${quote(candidate.entity.canonicalName)} kehna chahte hain?\n\n1. Haan\n2. Nahi`;

export const formatInvalidSelection = (): string =>
  'Selection samajh nahi aaya. Kripya 1, 2 ya 3 me se ek option bhejein.';

export const formatClarificationExpired = (): string =>
  'Clarification expire ho gayi. Kripya apna sawal dobara bhejein.';
