import { MessageLanguage } from '../../../types/message.types.js';
import type { FreshnessState } from '../types/whatsapp-presentation.types.js';
import { parseMandiSourceDate } from '../../../utils/mandi-freshness.js';
export declare const parseWhatsAppSourceDate: (value: string | null | undefined) => ReturnType<typeof parseMandiSourceDate>;
export declare const formatWhatsAppDate: (value: string | null | undefined, language: MessageLanguage) => string | null;
export declare const calculateFreshnessState: (value: string | null | undefined, now?: Date) => FreshnessState;
export declare const calculateFreshnessAgeDays: (value: string | null | undefined, now?: Date) => number | null;
