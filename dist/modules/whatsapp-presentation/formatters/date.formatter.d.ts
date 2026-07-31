import { MessageLanguage } from '../../../types/message.types.js';
import type { FreshnessState } from '../types/whatsapp-presentation.types.js';
type DateParts = {
    year: number;
    month: number;
    day: number;
    timestamp: number;
};
export declare const parseWhatsAppSourceDate: (value: string | null | undefined) => DateParts | null;
export declare const formatWhatsAppDate: (value: string | null | undefined, language: MessageLanguage) => string | null;
export declare const calculateFreshnessState: (value: string | null | undefined, now?: Date) => FreshnessState;
export {};
