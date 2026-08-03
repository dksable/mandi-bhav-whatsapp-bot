import type { MandiFreshness, MandiPrice } from '../types/mandi.types.js';
type DateParts = {
    year: number;
    month: number;
    day: number;
    timestamp: number;
};
export declare const parseMandiSourceDate: (value: string | null | undefined) => DateParts | null;
export declare const calculateMandiAgeDays: (value: string | null | undefined, now?: Date) => number | null;
export declare const calculateMandiFreshness: (value: string | null | undefined, now?: Date) => MandiFreshness;
export declare const getLatestMandiDataDate: (prices: MandiPrice[]) => string | null;
export declare const getDatePartsInTimezone: (date: Date) => {
    year: number;
    month: number;
    day: number;
};
export {};
