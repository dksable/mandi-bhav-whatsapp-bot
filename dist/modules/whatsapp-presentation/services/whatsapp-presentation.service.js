import { MessageLanguage } from '../../../types/message.types.js';
import { formatPresentationAmbiguity, formatPresentationMissingCommodity, formatPresentationMissingLocation, formatPresentationNoData, } from '../formatters/clarification.formatter.js';
import { formatPresentationServiceUnavailable, formatPresentationVoiceFailure, } from '../formatters/mandi-error.formatter.js';
import { formatMultipleMandiReply } from '../formatters/mandi-multiple-results.formatter.js';
import { formatSingleMandiReply } from '../formatters/mandi-single-result.formatter.js';
export class WhatsAppPresentationService {
    formatSingleMandiResult(input) {
        return formatSingleMandiReply(input);
    }
    formatMultipleMandiResults(input) {
        return formatMultipleMandiReply(input);
    }
    formatNoData(input) {
        return formatPresentationNoData(input);
    }
    formatMissingCommodity(language) {
        return formatPresentationMissingCommodity(language);
    }
    formatMissingLocation(language) {
        return formatPresentationMissingLocation(language);
    }
    formatAmbiguity(input) {
        return formatPresentationAmbiguity(input);
    }
    formatServiceUnavailable(language) {
        return formatPresentationServiceUnavailable(language);
    }
    formatVoiceFailure(language) {
        return formatPresentationVoiceFailure(language);
    }
}
export const normalizePresentationLanguage = (language) => {
    if (language === MessageLanguage.HINDI ||
        language === MessageLanguage.ENGLISH) {
        return language;
    }
    return MessageLanguage.HINGLISH;
};
export const whatsappPresentationService = new WhatsAppPresentationService();
//# sourceMappingURL=whatsapp-presentation.service.js.map