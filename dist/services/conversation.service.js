import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { formatExternalServiceErrorResponse } from '../formatters/error-response.formatter.js';
import { formatClarificationConversation, formatGuidanceConversation, formatMandiPriceConversation, } from '../formatters/whatsapp-response.formatter.js';
import { parseMessage } from '../parsers/message.parser.js';
import { conversationMemoryService, } from '../modules/conversation/services/conversation-memory.service.js';
import { conversationContextStore, } from './conversation-context.store.js';
import { LocationResolutionService } from './location-resolution.service.js';
import { formatAmbiguousLocation, formatLocationCleared, formatLocationNotFound, formatLocationSaved, } from './location-message.templates.js';
import { MandiService } from './mandi.service.js';
import { ConversationStatus, } from '../types/conversation.types.js';
import { MessageIntent, } from '../types/message.types.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';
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
    contextStore;
    locationResolutionService;
    memoryService;
    constructor(mandiService = new MandiService(), contextStore = conversationContextStore, locationResolutionService = new LocationResolutionService(), memoryService = conversationMemoryService) {
        this.mandiService = mandiService;
        this.contextStore = contextStore;
        this.locationResolutionService = locationResolutionService;
        this.memoryService = memoryService;
    }
    async respond(message, limit, options) {
        const formatterStartedAt = Date.now();
        const baseParsedMessage = parseMessage(message);
        const memoryResolved = options.phoneNumber
            ? await this.memoryService.processMessage({
                phoneNumber: options.phoneNumber,
                message,
                requestId: options.requestId,
            })
            : null;
        const parsedMessage = memoryResolved !== null
            ? this.applyResolvedMemory(baseParsedMessage, memoryResolved)
            : baseParsedMessage;
        if (options.phoneNumber &&
            baseParsedMessage.intent === MessageIntent.CLEAR_LOCATION) {
            await this.memoryService.clearConversation(options.phoneNumber);
        }
        if (options.contextKey && env.location.enabled) {
            const contextualResult = await this.tryRespondWithContext(parsedMessage, limit, options);
            if (contextualResult !== null) {
                await this.saveMemoryResponse(memoryResolved, contextualResult.replyText);
                return contextualResult;
            }
        }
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
            await this.saveMemoryResponse(memoryResolved, result.replyText);
            return result;
        }
        if (parsedMessage.rawLocation && parsedMessage.market === null) {
            const resolution = this.locationResolutionService.resolveTextLocation(parsedMessage.rawLocation);
            if (resolution.status === 'AMBIGUOUS') {
                const formatted = this.toLocationGuidanceResult(parsedMessage, formatAmbiguousLocation(resolution.candidates, parsedMessage.language));
                logConversation(parsedMessage, formatted, options, {
                    recordsFormatted: 0,
                    staleDataWarningAdded: false,
                    formatterDurationMs: Date.now() - formatterStartedAt,
                });
                await this.saveMemoryResponse(memoryResolved, formatted.replyText);
                return formatted;
            }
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
            await this.saveMemoryResponse(memoryResolved, result.replyText);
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
            await this.saveMemoryResponse(memoryResolved, result.replyText);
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
                await this.saveMemoryResponse(memoryResolved, result.replyText);
                return result;
            }
            throw error instanceof Error
                ? error
                : new AppError('Unexpected conversation error');
        }
    }
    applyResolvedMemory(parsedMessage, resolved) {
        if (resolved.resolvedIntent !== 'MANDI_PRICE') {
            return parsedMessage;
        }
        return {
            ...parsedMessage,
            intent: MessageIntent.MANDI_PRICE,
            commodity: resolved.crop,
            market: resolved.mandi,
            district: resolved.district,
            state: resolved.state,
            missingFields: resolved.missingFields,
            locationRequiresMapping: false,
            rawLocation: parsedMessage.rawLocation ??
                resolved.mandi ??
                resolved.district ??
                resolved.state,
        };
    }
    async saveMemoryResponse(resolved, responseText) {
        if (resolved === null) {
            return;
        }
        await this.memoryService.updateConversation(resolved.memory.conversationId, {
            lastResponse: responseText,
        });
    }
    async tryRespondWithContext(parsedMessage, limit, options) {
        if (!options.contextKey || !env.conversationContext.enabled) {
            return null;
        }
        if (parsedMessage.intent === MessageIntent.CLEAR_LOCATION) {
            this.contextStore.clear(options.contextKey);
            return this.toLocationGuidanceResult(parsedMessage, formatLocationCleared(parsedMessage.language));
        }
        const existingContext = this.contextStore.get(options.contextKey);
        const currentResolution = this.locationResolutionService.resolveTextLocation(parsedMessage.normalisedMessage);
        if (parsedMessage.intent === MessageIntent.SET_LOCATION) {
            if (currentResolution.status === 'AMBIGUOUS') {
                this.saveAmbiguity(options.contextKey, parsedMessage, currentResolution.candidates);
                return this.toLocationGuidanceResult(parsedMessage, formatAmbiguousLocation(currentResolution.candidates, parsedMessage.language));
            }
            if (currentResolution.selected === null) {
                return this.toLocationGuidanceResult(parsedMessage, formatLocationNotFound(parsedMessage.language));
            }
            this.savePreferredLocation(options.contextKey, parsedMessage, currentResolution.selected);
            return this.toLocationGuidanceResult(parsedMessage, formatLocationSaved(currentResolution.selected, parsedMessage.language));
        }
        if (parsedMessage.intent === MessageIntent.GREETING ||
            parsedMessage.intent === MessageIntent.HELP ||
            (parsedMessage.intent === MessageIntent.UNKNOWN &&
                existingContext?.expectedField === null)) {
            return null;
        }
        const ambiguityResolution = existingContext && existingContext.ambiguityCandidates.length > 0
            ? this.locationResolutionService.resolveCandidateWithText(existingContext.ambiguityCandidates, parsedMessage.normalisedMessage)
            : null;
        if (ambiguityResolution?.status === 'RESOLVED') {
            const merged = this.mergeParsedMessage(parsedMessage, existingContext, {
                location: ambiguityResolution.selected,
            });
            return await this.respondToMergedMessage(merged, limit, options);
        }
        if (currentResolution.status === 'AMBIGUOUS') {
            this.saveAmbiguity(options.contextKey, parsedMessage, currentResolution.candidates);
            return this.toLocationGuidanceResult(parsedMessage, formatAmbiguousLocation(currentResolution.candidates, parsedMessage.language));
        }
        const merged = this.mergeParsedMessage(parsedMessage, existingContext, {
            location: currentResolution.selected,
        });
        if (merged.intent !== MessageIntent.MANDI_PRICE) {
            return null;
        }
        if (merged.missingFields.length > 0 || merged.locationRequiresMapping) {
            this.savePendingContext(options.contextKey, merged);
            return null;
        }
        return await this.respondToMergedMessage(merged, limit, options);
    }
    mergeParsedMessage(parsedMessage, context, options) {
        const preferred = context?.preferredLocation ?? null;
        const location = options.location;
        const commodity = parsedMessage.commodity ?? context?.commodity ?? null;
        const market = parsedMessage.market ??
            location?.market ??
            context?.market ??
            preferred?.market ??
            null;
        const district = parsedMessage.district ??
            location?.district ??
            context?.district ??
            preferred?.district ??
            null;
        const state = parsedMessage.state ??
            location?.state ??
            context?.state ??
            preferred?.state ??
            null;
        const hasLocation = market !== null || district !== null || state !== null;
        const inferredMandiIntent = parsedMessage.intent === MessageIntent.MANDI_PRICE ||
            (context?.expectedField !== null &&
                context?.expectedField !== undefined &&
                (commodity !== null || hasLocation));
        const missingFields = [];
        if (inferredMandiIntent && commodity === null) {
            missingFields.push('COMMODITY');
        }
        if (inferredMandiIntent && !hasLocation) {
            missingFields.push('LOCATION');
        }
        return {
            ...parsedMessage,
            intent: inferredMandiIntent
                ? MessageIntent.MANDI_PRICE
                : parsedMessage.intent,
            commodity,
            market,
            district,
            state,
            rawLocation: parsedMessage.rawLocation ??
                location?.displayName ??
                context?.market ??
                null,
            missingFields,
            locationRequiresMapping: false,
        };
    }
    async respondToMergedMessage(parsedMessage, limit, options) {
        const mandiResult = await this.callMandiService(parsedMessage, limit, options);
        const { formatted } = formatMandiPriceConversation({
            parsedMessage,
            prices: mandiResult.prices,
            requestedLimit: limit,
        });
        if (options.contextKey) {
            this.clearPendingAfterSearch(options.contextKey);
        }
        return toConversationResult(formatted, {
            source: DATA_SOURCE.dataGovIn,
            cache: mandiResult.cache,
            externalApiCalled: true,
        });
    }
    savePendingContext(contextKey, parsedMessage) {
        this.contextStore.upsert(contextKey, (context) => ({
            ...context,
            expectedField: parsedMessage.missingFields[0] ?? null,
            commodity: parsedMessage.commodity,
            market: parsedMessage.market,
            district: parsedMessage.district,
            state: parsedMessage.state,
            ambiguityCandidates: parsedMessage.matchedTerms.location
                ? context.ambiguityCandidates
                : [],
            lastIntent: parsedMessage.intent,
            language: parsedMessage.language,
        }));
    }
    saveAmbiguity(contextKey, parsedMessage, candidates) {
        this.contextStore.upsert(contextKey, (context) => ({
            ...context,
            expectedField: 'LOCATION',
            commodity: parsedMessage.commodity ?? context.commodity,
            ambiguityCandidates: candidates,
            lastIntent: parsedMessage.intent,
            language: parsedMessage.language,
        }));
    }
    savePreferredLocation(contextKey, parsedMessage, location) {
        const preferredLocation = {
            market: location.market,
            city: location.city,
            district: location.district,
            state: location.state,
            latitude: location.latitude,
            longitude: location.longitude,
            source: 'TEXT_MESSAGE',
        };
        this.contextStore.upsert(contextKey, (context) => ({
            ...context,
            expectedField: null,
            preferredLocation,
            ambiguityCandidates: [],
            lastIntent: parsedMessage.intent,
            language: parsedMessage.language,
        }));
    }
    clearPendingAfterSearch(contextKey) {
        this.contextStore.upsert(contextKey, (context) => ({
            ...context,
            expectedField: null,
            commodity: null,
            market: null,
            district: null,
            state: null,
            ambiguityCandidates: [],
        }));
    }
    toLocationGuidanceResult(parsedMessage, replyText) {
        return toConversationResult({
            status: ConversationStatus.GUIDANCE,
            language: parsedMessage.language,
            intent: parsedMessage.intent,
            replyText,
            parsedQuery: parsedMessage,
            prices: [],
        }, {
            source: null,
            cache: null,
            externalApiCalled: false,
        });
    }
    async callMandiService(parsedMessage, limit, options) {
        const hasLocation = parsedMessage.market !== null ||
            parsedMessage.district !== null ||
            parsedMessage.state !== null;
        if (parsedMessage.commodity === null || !hasLocation) {
            throw new AppError('Parsed conversation query is incomplete', 500);
        }
        return this.mandiService.getMandiPrices({
            commodity: parsedMessage.commodity,
            market: parsedMessage.market ?? undefined,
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