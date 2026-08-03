import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { parseMessage } from '../parsers/message.parser.js';
import { MandiService } from './mandi.service.js';
import { getDataFoundMessage, getGreetingTemplate, getHelpTemplate, getExternalDataUnavailableMessage, getMissingFieldsTemplate, getNoDataMessage, getUnsupportedTemplate, } from './message-response.templates.js';
import { MessageIntent, } from '../types/message.types.js';
import { logger } from '../utils/logger.js';
const toParsedQueryResponse = (parsedMessage) => ({
    intent: parsedMessage.intent,
    language: parsedMessage.language,
    commodity: parsedMessage.commodity,
    market: parsedMessage.market,
    district: parsedMessage.district,
    state: parsedMessage.state,
    missingFields: parsedMessage.missingFields,
    confidence: parsedMessage.confidence,
});
const hasResolvedLocation = (parsedMessage) => parsedMessage.market !== null ||
    parsedMessage.district !== null ||
    parsedMessage.state !== null;
const controlledMissingFieldsFor = (parsedMessage) => {
    if (parsedMessage.intent !== MessageIntent.MANDI_PRICE &&
        parsedMessage.commodity === null &&
        !hasResolvedLocation(parsedMessage)) {
        return [];
    }
    if (parsedMessage.commodity === null) {
        return ['COMMODITY'];
    }
    if (!hasResolvedLocation(parsedMessage)) {
        return ['LOCATION'];
    }
    return [];
};
const logParserResult = (parsedMessage, options, governmentApiCalled, processingTimeMs) => {
    logger.info('Message parsed', {
        requestId: options.requestId,
        language: parsedMessage.language,
        intent: parsedMessage.intent,
        commodity: parsedMessage.commodity,
        location: parsedMessage.rawLocation,
        missingFields: parsedMessage.missingFields,
        confidence: parsedMessage.confidence,
        governmentApiCalled,
        processingTimeMs,
    });
};
export class MessageQueryService {
    mandiService;
    constructor(mandiService = new MandiService()) {
        this.mandiService = mandiService;
    }
    parse(message, options) {
        const startedAt = Date.now();
        const parsedMessage = parseMessage(message);
        logParserResult(parsedMessage, options, false, Date.now() - startedAt);
        return parsedMessage;
    }
    async search(message, limit, options) {
        const startedAt = Date.now();
        const parsedMessage = parseMessage(message);
        const controlledMissingFields = controlledMissingFieldsFor(parsedMessage);
        const controlledParsedMessage = {
            ...parsedMessage,
            intent: parsedMessage.intent === MessageIntent.UNKNOWN &&
                controlledMissingFields.length > 0
                ? MessageIntent.MANDI_PRICE
                : parsedMessage.intent,
            missingFields: controlledMissingFields.length > 0
                ? controlledMissingFields
                : parsedMessage.missingFields,
        };
        if (parsedMessage.intent === MessageIntent.GREETING) {
            const template = getGreetingTemplate(parsedMessage.language);
            logParserResult(parsedMessage, options, false, Date.now() - startedAt);
            return {
                message: template.message,
                data: {
                    status: 'GUIDANCE',
                    intent: parsedMessage.intent,
                    language: parsedMessage.language,
                    examples: template.examples,
                },
            };
        }
        if (parsedMessage.intent === MessageIntent.HELP) {
            const template = getHelpTemplate(parsedMessage.language);
            logParserResult(parsedMessage, options, false, Date.now() - startedAt);
            return {
                message: template.message,
                data: {
                    status: 'GUIDANCE',
                    intent: parsedMessage.intent,
                    language: parsedMessage.language,
                    examples: template.examples,
                    suggestion: template.suggestion,
                },
            };
        }
        if (controlledParsedMessage.intent !== MessageIntent.MANDI_PRICE) {
            const template = getUnsupportedTemplate(parsedMessage.language);
            logParserResult(parsedMessage, options, false, Date.now() - startedAt);
            return {
                message: template.message,
                data: {
                    status: 'UNSUPPORTED_INTENT',
                    intent: parsedMessage.intent,
                    language: parsedMessage.language,
                    supportedFeature: 'MANDI_PRICE',
                    suggestion: template.suggestion,
                },
            };
        }
        if (controlledParsedMessage.missingFields.length > 0) {
            const template = getMissingFieldsTemplate(controlledParsedMessage.language, controlledParsedMessage.missingFields);
            logParserResult(controlledParsedMessage, options, false, Date.now() - startedAt);
            return {
                message: template.message,
                data: {
                    status: 'NEEDS_CLARIFICATION',
                    parsedQuery: toParsedQueryResponse(controlledParsedMessage),
                    suggestion: template.suggestion,
                },
            };
        }
        if (parsedMessage.locationRequiresMapping) {
            const template = getMissingFieldsTemplate(parsedMessage.language, [
                'LOCATION',
            ]);
            logParserResult(parsedMessage, options, false, Date.now() - startedAt);
            return {
                message: template.message,
                data: {
                    status: 'NEEDS_CLARIFICATION',
                    parsedQuery: toParsedQueryResponse(parsedMessage),
                    suggestion: template.suggestion,
                },
            };
        }
        try {
            const mandiResult = await this.callMandiService(controlledParsedMessage, limit, options);
            logParserResult(controlledParsedMessage, options, true, Date.now() - startedAt);
            return this.toSearchResult(controlledParsedMessage, mandiResult, options.requestId);
        }
        catch (error) {
            if (error instanceof ExternalServiceError) {
                logParserResult(controlledParsedMessage, options, true, Date.now() - startedAt);
                throw new AppError(getExternalDataUnavailableMessage(parsedMessage.language), error.statusCode);
            }
            throw error instanceof Error
                ? error
                : new AppError('Unexpected message search error');
        }
    }
    async callMandiService(parsedMessage, limit, options) {
        return this.mandiService.getMandiPrices({
            commodity: parsedMessage.commodity ?? undefined,
            market: parsedMessage.market ?? undefined,
            district: parsedMessage.district ?? undefined,
            state: parsedMessage.state ?? undefined,
            limit,
            offset: 0,
        }, {
            requestId: options.requestId,
        });
    }
    toSearchResult(parsedMessage, mandiResult, requestId) {
        const message = mandiResult.count === 0
            ? getNoDataMessage(parsedMessage.language)
            : getDataFoundMessage(parsedMessage.language);
        return {
            message,
            data: {
                parsedQuery: toParsedQueryResponse(parsedMessage),
                count: mandiResult.count,
                prices: mandiResult.prices,
            },
            meta: {
                requestId,
                source: DATA_SOURCE.dataGovIn,
                cache: mandiResult.cache,
                fetchedAt: mandiResult.fetchedAt,
                data: mandiResult.data,
            },
        };
    }
}
//# sourceMappingURL=message-query.service.js.map