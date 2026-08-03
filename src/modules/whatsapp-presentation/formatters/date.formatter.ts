import { MessageLanguage } from '../../../types/message.types.js';
import type { FreshnessState } from '../types/whatsapp-presentation.types.js';
import {
  calculateMandiAgeDays,
  calculateMandiFreshness,
  parseMandiSourceDate,
} from '../../../utils/mandi-freshness.js';

const monthNames = {
  [MessageLanguage.HINDI]: [
    'जनवरी',
    'फ़रवरी',
    'मार्च',
    'अप्रैल',
    'मई',
    'जून',
    'जुलाई',
    'अगस्त',
    'सितंबर',
    'अक्टूबर',
    'नवंबर',
    'दिसंबर',
  ],
  [MessageLanguage.HINGLISH]: [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
  [MessageLanguage.ENGLISH]: [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
  [MessageLanguage.UNKNOWN]: [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
} as const;

export const parseWhatsAppSourceDate = (
  value: string | null | undefined,
): ReturnType<typeof parseMandiSourceDate> => parseMandiSourceDate(value);

export const formatWhatsAppDate = (
  value: string | null | undefined,
  language: MessageLanguage,
): string | null => {
  if (!value) {
    return null;
  }

  const parsedDate = parseWhatsAppSourceDate(value);

  if (!parsedDate) {
    return value.trim();
  }

  const month = monthNames[language][parsedDate.month - 1] ?? '';
  return `${parsedDate.day} ${month} ${parsedDate.year}`;
};

export const calculateFreshnessState = (
  value: string | null | undefined,
  now = new Date(),
): FreshnessState => {
  return calculateMandiFreshness(value, now);
};

export const calculateFreshnessAgeDays = (
  value: string | null | undefined,
  now = new Date(),
): number | null => {
  return calculateMandiAgeDays(value, now);
};
