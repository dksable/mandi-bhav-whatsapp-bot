import { getTemplates } from '../templates/index.js';
import type { MessageLanguage } from '../types/message.types.js';

const formatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

export const formatPrice = (
  value: number | null | undefined,
  language: MessageLanguage,
): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return getTemplates(language).unavailable;
  }

  return `₹${formatter.format(value)}`;
};

export const formatPriceWithUnit = (
  value: number | null | undefined,
  language: MessageLanguage,
): string => `${formatPrice(value, language)} ${getTemplates(language).unit}`;
