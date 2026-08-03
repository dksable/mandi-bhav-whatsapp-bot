import { env } from '../config/env.js';
import type { MandiFreshness, MandiPrice } from '../types/mandi.types.js';

type DateParts = {
  year: number;
  month: number;
  day: number;
  timestamp: number;
};

export const parseMandiSourceDate = (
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

export const calculateMandiAgeDays = (
  value: string | null | undefined,
  now = new Date(),
): number | null => {
  const parsedDate = parseMandiSourceDate(value);

  if (!parsedDate) {
    return null;
  }

  const today = getDatePartsInTimezone(now);
  const todayTimestamp = Date.UTC(today.year, today.month - 1, today.day);
  const ageDays = Math.floor(
    (todayTimestamp - parsedDate.timestamp) / (24 * 60 * 60 * 1000),
  );

  return ageDays >= 0 ? ageDays : null;
};

export const calculateMandiFreshness = (
  value: string | null | undefined,
  now = new Date(),
): MandiFreshness => {
  const ageDays = calculateMandiAgeDays(value, now);

  if (ageDays === null) {
    return 'UNKNOWN';
  }

  if (ageDays === 0) {
    return 'TODAY';
  }

  if (ageDays <= env.mandiFallback.freshnessRecentDays) {
    return 'LATEST_AVAILABLE';
  }

  if (ageDays <= env.mandiFallback.freshnessOldDays) {
    return 'OLD';
  }

  return 'VERY_OLD';
};

export const getLatestMandiDataDate = (prices: MandiPrice[]): string | null => {
  const latest = prices
    .map((price) => ({
      arrivalDate: price.arrivalDate,
      parsed: parseMandiSourceDate(price.arrivalDate),
    }))
    .filter(
      (value): value is { arrivalDate: string; parsed: DateParts } =>
        value.parsed !== null,
    )
    .sort((left, right) => right.parsed.timestamp - left.parsed.timestamp)[0];

  return latest?.arrivalDate ?? prices[0]?.arrivalDate ?? null;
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

export const getDatePartsInTimezone = (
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
