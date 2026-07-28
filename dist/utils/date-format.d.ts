import { MessageLanguage } from '../types/message.types.js';
export type ParsedSourceDate = {
    timestamp: number;
    year: number;
    month: number;
    day: number;
};
export declare const parseSourceDate: (value: string) => ParsedSourceDate | null;
export declare const formatSourceDate: (sourceDate: string, language: MessageLanguage) => string;
export declare const isSourceDateOlderThanToday: (sourceDate: string, now?: Date) => boolean;
