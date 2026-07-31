import { MessageLanguage } from '../../../types/message.types.js';
import type { AmbiguityReplyInput, MandiReplyInput, NoDataReplyInput, NormalizedMandiReplyPrice, WhatsAppPresentationLanguage } from '../types/whatsapp-presentation.types.js';
export declare class WhatsAppPresentationService {
    formatSingleMandiResult(input: MandiReplyInput): string;
    formatMultipleMandiResults(input: MandiReplyInput): {
        message: string;
        shownResults: NormalizedMandiReplyPrice[];
    };
    formatNoData(input: NoDataReplyInput): string;
    formatMissingCommodity(language: WhatsAppPresentationLanguage): string;
    formatMissingLocation(language: WhatsAppPresentationLanguage): string;
    formatAmbiguity(input: AmbiguityReplyInput): string;
    formatServiceUnavailable(language: WhatsAppPresentationLanguage): string;
    formatVoiceFailure(language: WhatsAppPresentationLanguage): string;
}
export declare const normalizePresentationLanguage: (language: MessageLanguage) => WhatsAppPresentationLanguage;
export declare const whatsappPresentationService: WhatsAppPresentationService;
