import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { formatExternalServiceErrorResponse } from '../formatters/error-response.formatter.js';
import { formatClarificationConversation, formatGuidanceConversation, formatMandiPriceConversation, } from '../formatters/whatsapp-response.formatter.js';
import { parseMessage } from '../parsers/message.parser.js';
import { MandiService } from './mandi.service.js';
import { ConversationStatus, } from '../types/conversation.types.js';
import { MessageIntent } from '../types/message.types.js';
import { logger } from '../utils/logger.js';
const toConversationResult = (formatted, options) => ({
    ...formatted,
    source: options.source,
    cache: options.cache,
    generatedAt: new Date().toISOString(),
    externalApiCalled: options.externalApiCalled,
});
const logConversation = (parsedMessage, result, options, metadata) => {
    logger.info('Conversation response formatted', {
        requestId: options.requestId,
        language: parsedMessage.language,
        intent: parsedMessage.intent,
        status: result.status,
        recordsFormatted: metadata.recordsFormatted,
        replyLength: result.replyText.length,
        formatterDurationMs: metadata.formatterDurationMs,
        staleDataWarningAdded: metadata.staleDataWarningAdded,
        externalApiCalled: result.externalApiCalled,
    });
};
export class ConversationService {
    mandiService;
    constructor(mandiService = new MandiService()) {
        this.mandiService = mandiService;
    }
    async respond(message, limit, options) {
        const formatterStartedAt = Date.now();
        const parsedMessage = parseMessage(message);
        if (parsedMessage.intent === MessageIntent.GREETING ||
            parsedMessage.intent === MessageIntent.HELP ||
            parsedMessage.intent === MessageIntent.UNKNOWN) {
            const formatted = formatGuidanceConversation(parsedMessage);
            const result = toConversationResult(formatted, {
                source: null,
                cache: null,
                externalApiCalled: false,
            });
            logConversation(parsedMessage, result, options, {
                recordsFormatted: 0,
                staleDataWarningAdded: false,
                formatterDurationMs: Date.now() - formatterStartedAt,
            });
            return result;
        }
        if (parsedMessage.missingFields.length > 0 ||
            parsedMessage.locationRequiresMapping) {
            const formatted = formatClarificationConversation(parsedMessage);
            const result = toConversationResult(formatted, {
                source: null,
                cache: null,
                externalApiCalled: false,
            });
            logConversation(parsedMessage, result, options, {
                recordsFormatted: 0,
                staleDataWarningAdded: false,
                formatterDurationMs: Date.now() - formatterStartedAt,
            });
            return result;
        }
        try {
            const mandiResult = await this.callMandiService(parsedMessage, limit, options);
            const { formatted, metadata } = formatMandiPriceConversation({
                parsedMessage,
                prices: mandiResult.prices,
                requestedLimit: limit,
            });
            const result = toConversationResult(formatted, {
                source: DATA_SOURCE.dataGovIn,
                cache: mandiResult.cache,
                externalApiCalled: true,
            });
            logConversation(parsedMessage, result, options, {
                ...metadata,
                formatterDurationMs: Date.now() - formatterStartedAt,
            });
            return result;
        }
        catch (error) {
            if (error instanceof ExternalServiceError) {
                const replyText = formatExternalServiceErrorResponse(parsedMessage.language, error.category);
                const result = toConversationResult({
                    status: ConversationStatus.EXTERNAL_SERVICE_ERROR,
                    language: parsedMessage.language,
                    intent: parsedMessage.intent,
                    replyText,
                    parsedQuery: parsedMessage,
                    prices: [],
                }, {
                    source: DATA_SOURCE.dataGovIn,
                    cache: null,
                    externalApiCalled: true,
                });
                logConversation(parsedMessage, result, options, {
                    recordsFormatted: 0,
                    staleDataWarningAdded: false,
                    formatterDurationMs: Date.now() - formatterStartedAt,
                });
                return result;
            }
            throw error instanceof Error
                ? error
                : new AppError('Unexpected conversation error');
        }
    }
    async callMandiService(parsedMessage, limit, options) {
        if (parsedMessage.commodity === null || parsedMessage.market === null) {
            throw new AppError('Parsed conversation query is incomplete', 500);
        }
        return this.mandiService.getMandiPrices({
            commodity: parsedMessage.commodity,
            market: parsedMessage.market,
            district: parsedMessage.district ?? undefined,
            state: parsedMessage.state ?? undefined,
            limit,
            offset: 0,
        }, {
            requestId: options.requestId,
        });
    }
}
//# sourceMappingURL=conversation.service.js.map