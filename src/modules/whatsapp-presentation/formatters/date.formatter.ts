import { env } from '../../../config/env.js';
import { MessageLanguage } from '../../../types/message.types.js';
import type { FreshnessState } from '../types/whatsapp-presentation.types.js';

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

type DateParts = {
  year: number;
  month: number;
  day: number;
  timestamp: number;
};

export const parseWhatsAppSourceDate = (
  value: string | null | undefined,
): DateParts | null => {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);

  if (isoDateMatch) {
    return toDateParts(
      Number(isoDateMatch[1]),
      Number(isoDateMatch[2]),
      Number(isoDateMatch[3]),
    );
  }

  const indianDateMatch = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(trimmed);

  if (indianDateMatch) {
    return toDateParts(
      Number(indianDateMatch[3]),
      Number(indianDateMatch[2]),
      Number(indianDateMatch[1]),
    );
  }

  const parsedTimestamp = Date.parse(trimmed);

  if (Number.isFinite(parsedTimestamp)) {
    const parts = getDatePartsInTimezone(new Date(parsedTimestamp));
    return {
      ...parts,
      timestamp: Date.UTC(parts.year, parts.month - 1, parts.day),
    };
  }

  return null;
};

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
  const parsedDate = parseWhatsAppSourceDate(value);

  if (!parsedDate) {
    return 'UNKNOWN';
  }

  const today = getDatePartsInTimezone(now);
  const todayTimestamp = Date.UTC(today.year, today.month - 1, today.day);
  const ageDays = Math.floor(
    (todayTimestamp - parsedDate.timestamp) / (24 * 60 * 60 * 1000),
  );

  if (ageDays === 0) {
    return 'TODAY';
  }

  if (ageDays > 0 && ageDays <= 3) {
    return 'RECENT';
  }

  if (ageDays > 3) {
    return 'OLD';
  }

  return 'UNKNOWN';
};

const toDateParts = (
  year: number,
  month: number,
  day: number,
): DateParts | null => {
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day, timestamp };
};

const getDatePartsInTimezone = (
  date: Date,
): { year: number; month: number; day: number } => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: env.appTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  return {
    year: Number(parts.find((part) => part.type === 'year')?.value),
    month: Number(parts.find((part) => part.type === 'month')?.value),
    day: Number(parts.find((part) => part.type === 'day')?.value),
  };
};
