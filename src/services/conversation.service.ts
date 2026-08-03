import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { formatExternalServiceErrorResponse } from '../formatters/error-response.formatter.js';
import {
  formatClarificationConversation,
  formatGuidanceConversation,
  formatMandiPriceConversation,
} from '../formatters/whatsapp-response.formatter.js';
import { parseMessage } from '../parsers/message.parser.js';
import {
  conversationMemoryService,
  type ConversationMemoryService,
} from '../modules/conversation/services/conversation-memory.service.js';
import type { ResolvedConversationRequest } from '../modules/conversation/types/conversation-memory.types.js';
import {
  conversationContextStore,
  type ConversationContextStore,
} from './conversation-context.store.js';
import { LocationResolutionService } from './location-resolution.service.js';
import {
  formatAmbiguousLocation,
  formatLocationCleared,
  formatLocationNotFound,
  formatLocationSaved,
} from './location-message.templates.js';
import { MandiService } from './mandi.service.js';
import {
  ConversationQueryState,
  ConversationStatus,
  type ConversationResult,
  type FormattedConversationResponse,
} from '../types/conversation.types.js';
import type {
  CacheStatus,
  MandiDataMetadata,
  MandiPricesResult,
} from '../types/mandi.types.js';
import {
  MessageIntent,
  type MissingField,
  type ParsedMessage,
} from '../types/message.types.js';
import type {
  ConversationContext,
  PreferredLocation,
  ResolvedLocationCandidate,
} from '../types/location.types.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

type ConversationServiceOptions = {
  requestId: string;
  contextKey?: string | undefined;
  phoneNumber?: string | undefined;
};

type MandiPriceService = {
  getMandiPrices(
    query: {
      commodity?: string | undefined;
      market?: string | undefined;
      district?: string | undefined;
      state?: string | undefined;
      limit: number;
      offset: number;
    },
    options: { requestId: string },
  ): Promise<MandiPricesResult>;
};

type ConversationMetadata = {
  recordsFormatted: number;
  staleDataWarningAdded: boolean;
  formatterDurationMs: number;
  contextHit?: boolean | undefined;
  expectedFieldBefore?: MissingField | null | undefined;
  expectedFieldAfter?: MissingField | null | undefined;
  memoryUsed?: boolean | undefined;
  commodityResolved?: boolean | undefined;
  locationResolved?: boolean | undefined;
  clarificationSent?: boolean | undefined;
  queryState?: ConversationQueryState | undefined;
  formatterSelected?: 'BETTER_REPLY_UI' | 'LEGACY' | undefined;
};

type ContextFlowMetadata = {
  formatterStartedAt: number;
  memoryUsed: boolean;
  contextBefore: ConversationContext | null;
};

type PendingContextResult = {
  result: ConversationResult;
  expectedFieldAfter: MissingField | null;
};

const toConversationResult = (
  formatted: FormattedConversationResponse,
  options: {
    source: 'data.gov.in' | null;
    cache: CacheStatus | null;
    data?: MandiDataMetadata | null | undefined;
    externalApiCalled: boolean;
  },
): ConversationResult => ({
  ...formatted,
  source: options.source,
  cache: options.cache,
  data: options.data ?? null,
  generatedAt: new Date().toISOString(),
  externalApiCalled: options.externalApiCalled,
});

const logConversation = (
  parsedMessage: ParsedMessage,
  result: ConversationResult,
  options: ConversationServiceOptions,
  metadata: ConversationMetadata,
): void => {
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
    contextHit: metadata.contextHit,
    expectedFieldBefore: metadata.expectedFieldBefore,
    expectedFieldAfter: metadata.expectedFieldAfter,
    memoryUsed: metadata.memoryUsed,
    commodityResolved: metadata.commodityResolved,
    locationResolved: metadata.locationResolved,
    clarificationSent: metadata.clarificationSent,
    queryState: metadata.queryState,
    formatterSelected: metadata.formatterSelected,
  });
};

const hasResolvedLocation = (parsedMessage: ParsedMessage): boolean =>
  parsedMessage.market !== null ||
  parsedMessage.district !== null ||
  parsedMessage.state !== null;

const queryStateFor = (
  parsedMessage: ParsedMessage,
): ConversationQueryState => {
  if (
    parsedMessage.intent === MessageIntent.GREETING ||
    parsedMessage.intent === MessageIntent.HELP ||
    parsedMessage.intent === MessageIntent.CLEAR_LOCATION ||
    parsedMessage.intent === MessageIntent.SET_LOCATION
  ) {
    return ConversationQueryState.UNSUPPORTED;
  }

  if (parsedMessage.locationRequiresMapping) {
    return ConversationQueryState.AMBIGUOUS;
  }

  if (
    parsedMessage.intent !== MessageIntent.MANDI_PRICE &&
    parsedMessage.commodity === null &&
    !hasResolvedLocation(parsedMessage)
  ) {
    return ConversationQueryState.UNSUPPORTED;
  }

  if (parsedMessage.commodity === null) {
    return ConversationQueryState.NEEDS_COMMODITY;
  }

  if (!hasResolvedLocation(parsedMessage)) {
    return ConversationQueryState.NEEDS_LOCATION;
  }

  return ConversationQueryState.COMPLETE;
};

const missingFieldsForState = (
  state: ConversationQueryState,
): MissingField[] => {
  if (state === ConversationQueryState.NEEDS_COMMODITY) {
    return ['COMMODITY'];
  }

  if (state === ConversationQueryState.NEEDS_LOCATION) {
    return ['LOCATION'];
  }

  return [];
};

const withControlledMissingFields = (
  parsedMessage: ParsedMessage,
): ParsedMessage => {
  const missingFields = missingFieldsForState(queryStateFor(parsedMessage));

  return {
    ...parsedMessage,
    intent:
      parsedMessage.intent === MessageIntent.UNKNOWN && missingFields.length > 0
        ? MessageIntent.MANDI_PRICE
        : parsedMessage.intent,
    missingFields:
      missingFields.length > 0 ? missingFields : parsedMessage.missingFields,
  };
};

export class ConversationService {
  public constructor(
    private readonly mandiService: MandiPriceService = new MandiService(),
    private readonly contextStore: ConversationContextStore = conversationContextStore,
    private readonly locationResolutionService = new LocationResolutionService(),
    private readonly memoryService: ConversationMemoryService = conversationMemoryService,
  ) {}

  public async respond(
    message: string,
    limit: number,
    options: ConversationServiceOptions,
  ): Promise<ConversationResult> {
    const formatterStartedAt = Date.now();
    const baseParsedMessage = parseMessage(message);
    const memoryResolved = options.phoneNumber
      ? await this.memoryService.processMessage({
          phoneNumber: options.phoneNumber,
          message,
          requestId: options.requestId,
        })
      : null;
    const parsedMessage =
      memoryResolved !== null
        ? this.applyResolvedMemory(baseParsedMessage, memoryResolved)
        : baseParsedMessage;
    const contextBefore = options.contextKey
      ? this.contextStore.get(options.contextKey)
      : null;

    if (
      options.phoneNumber &&
      baseParsedMessage.intent === MessageIntent.CLEAR_LOCATION
    ) {
      await this.memoryService.clearConversation(options.phoneNumber);
    }

    if (options.contextKey && env.location.enabled) {
      const contextualResult = await this.tryRespondWithContext(
        parsedMessage,
        limit,
        options,
        {
          formatterStartedAt,
          memoryUsed: memoryResolved?.memoryUsed ?? false,
          contextBefore,
        },
      );

      if (contextualResult !== null) {
        await this.saveMemoryResponse(
          memoryResolved,
          contextualResult.replyText,
        );
        return contextualResult;
      }
    }

    if (
      parsedMessage.intent === MessageIntent.GREETING ||
      parsedMessage.intent === MessageIntent.HELP ||
      parsedMessage.intent === MessageIntent.UNKNOWN
    ) {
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
        contextHit: contextBefore !== null,
        expectedFieldBefore: contextBefore?.expectedField ?? null,
        expectedFieldAfter: contextBefore?.expectedField ?? null,
        memoryUsed: memoryResolved?.memoryUsed ?? false,
        commodityResolved: parsedMessage.commodity !== null,
        locationResolved: hasResolvedLocation(parsedMessage),
        clarificationSent: false,
        queryState: ConversationQueryState.UNSUPPORTED,
      });
      await this.saveMemoryResponse(memoryResolved, result.replyText);

      return result;
    }

    if (parsedMessage.rawLocation && parsedMessage.market === null) {
      const resolution = this.locationResolutionService.resolveTextLocation(
        parsedMessage.rawLocation,
      );

      if (resolution.status === 'AMBIGUOUS') {
        const formatted = this.toLocationGuidanceResult(
          parsedMessage,
          formatAmbiguousLocation(
            resolution.candidates,
            parsedMessage.language,
          ),
        );
        logConversation(parsedMessage, formatted, options, {
          recordsFormatted: 0,
          staleDataWarningAdded: false,
          formatterDurationMs: Date.now() - formatterStartedAt,
          contextHit: contextBefore !== null,
          expectedFieldBefore: contextBefore?.expectedField ?? null,
          expectedFieldAfter: contextBefore?.expectedField ?? null,
          memoryUsed: memoryResolved?.memoryUsed ?? false,
          commodityResolved: parsedMessage.commodity !== null,
          locationResolved: hasResolvedLocation(parsedMessage),
          clarificationSent: true,
          queryState: ConversationQueryState.AMBIGUOUS,
        });
        await this.saveMemoryResponse(memoryResolved, formatted.replyText);
        return formatted;
      }
    }

    const controlledParsedMessage = withControlledMissingFields(parsedMessage);
    const queryState = queryStateFor(controlledParsedMessage);

    if (queryState !== ConversationQueryState.COMPLETE) {
      const pending = this.toPendingContextResult(
        controlledParsedMessage,
        options.contextKey,
      );
      logConversation(controlledParsedMessage, pending.result, options, {
        recordsFormatted: 0,
        staleDataWarningAdded: false,
        formatterDurationMs: Date.now() - formatterStartedAt,
        contextHit: contextBefore !== null,
        expectedFieldBefore: contextBefore?.expectedField ?? null,
        expectedFieldAfter: pending.expectedFieldAfter,
        memoryUsed: memoryResolved?.memoryUsed ?? false,
        commodityResolved: controlledParsedMessage.commodity !== null,
        locationResolved: hasResolvedLocation(controlledParsedMessage),
        clarificationSent:
          queryState === ConversationQueryState.NEEDS_COMMODITY ||
          queryState === ConversationQueryState.NEEDS_LOCATION ||
          queryState === ConversationQueryState.AMBIGUOUS,
        queryState,
      });
      await this.saveMemoryResponse(memoryResolved, pending.result.replyText);

      return pending.result;
    }

    try {
      const mandiResult = await this.callMandiService(
        controlledParsedMessage,
        limit,
        options,
      );
      const { formatted, metadata } = formatMandiPriceConversation({
        parsedMessage: controlledParsedMessage,
        prices: mandiResult.prices,
        requestedLimit: limit,
        cacheStatus: mandiResult.cache,
        data: mandiResult.data,
      });
      const result = toConversationResult(formatted, {
        source: DATA_SOURCE.dataGovIn,
        cache: mandiResult.cache,
        data: mandiResult.data,
        externalApiCalled: true,
      });

      logConversation(controlledParsedMessage, result, options, {
        ...metadata,
        formatterDurationMs: Date.now() - formatterStartedAt,
        contextHit: contextBefore !== null,
        expectedFieldBefore: contextBefore?.expectedField ?? null,
        expectedFieldAfter: null,
        memoryUsed: memoryResolved?.memoryUsed ?? false,
        commodityResolved: true,
        locationResolved: true,
        clarificationSent: false,
        queryState,
      });
      await this.saveMemoryResponse(memoryResolved, result.replyText);
      if (options.contextKey) {
        this.clearPendingAfterSearch(options.contextKey);
      }

      return result;
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        const replyText = formatExternalServiceErrorResponse(
          parsedMessage.language,
          error.category,
        );
        const result = toConversationResult(
          {
            status: ConversationStatus.EXTERNAL_SERVICE_ERROR,
            language: parsedMessage.language,
            intent: parsedMessage.intent,
            replyText,
            parsedQuery: parsedMessage,
            prices: [],
          },
          {
            source: DATA_SOURCE.dataGovIn,
            cache: null,
            externalApiCalled: true,
          },
        );
        logConversation(controlledParsedMessage, result, options, {
          recordsFormatted: 0,
          staleDataWarningAdded: false,
          formatterDurationMs: Date.now() - formatterStartedAt,
          contextHit: contextBefore !== null,
          expectedFieldBefore: contextBefore?.expectedField ?? null,
          expectedFieldAfter: contextBefore?.expectedField ?? null,
          memoryUsed: memoryResolved?.memoryUsed ?? false,
          commodityResolved: controlledParsedMessage.commodity !== null,
          locationResolved: hasResolvedLocation(controlledParsedMessage),
          clarificationSent: false,
          queryState,
        });
        await this.saveMemoryResponse(memoryResolved, result.replyText);

        return result;
      }

      throw error instanceof Error
        ? error
        : new AppError('Unexpected conversation error');
    }
  }

  private applyResolvedMemory(
    parsedMessage: ParsedMessage,
    resolved: ResolvedConversationRequest,
  ): ParsedMessage {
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
      rawLocation:
        parsedMessage.rawLocation ??
        resolved.mandi ??
        resolved.district ??
        resolved.state,
    };
  }

  private async saveMemoryResponse(
    resolved: ResolvedConversationRequest | null,
    responseText: string,
  ): Promise<void> {
    if (resolved === null) {
      return;
    }

    await this.memoryService.updateConversation(
      resolved.memory.conversationId,
      {
        lastResponse: responseText,
      },
    );
  }

  private async tryRespondWithContext(
    parsedMessage: ParsedMessage,
    limit: number,
    options: Required<Pick<ConversationServiceOptions, 'requestId'>> &
      Pick<ConversationServiceOptions, 'contextKey'>,
    metadata: ContextFlowMetadata,
  ): Promise<ConversationResult | null> {
    if (!options.contextKey || !env.conversationContext.enabled) {
      return null;
    }

    if (parsedMessage.intent === MessageIntent.CLEAR_LOCATION) {
      this.contextStore.clear(options.contextKey);
      const result = this.toLocationGuidanceResult(
        parsedMessage,
        formatLocationCleared(parsedMessage.language),
      );
      logConversation(parsedMessage, result, options, {
        recordsFormatted: 0,
        staleDataWarningAdded: false,
        formatterDurationMs: Date.now() - metadata.formatterStartedAt,
        contextHit: metadata.contextBefore !== null,
        expectedFieldBefore: metadata.contextBefore?.expectedField ?? null,
        expectedFieldAfter: null,
        memoryUsed: metadata.memoryUsed,
        commodityResolved: parsedMessage.commodity !== null,
        locationResolved: hasResolvedLocation(parsedMessage),
        clarificationSent: false,
        queryState: ConversationQueryState.UNSUPPORTED,
      });
      return result;
    }

    const existingContext = this.contextStore.get(options.contextKey);
    const currentResolution =
      this.locationResolutionService.resolveTextLocation(
        parsedMessage.normalisedMessage,
      );

    if (parsedMessage.intent === MessageIntent.SET_LOCATION) {
      if (currentResolution.status === 'AMBIGUOUS') {
        this.saveAmbiguity(
          options.contextKey,
          parsedMessage,
          currentResolution.candidates,
        );
        const result = this.toLocationGuidanceResult(
          parsedMessage,
          formatAmbiguousLocation(
            currentResolution.candidates,
            parsedMessage.language,
          ),
        );
        logConversation(parsedMessage, result, options, {
          recordsFormatted: 0,
          staleDataWarningAdded: false,
          formatterDurationMs: Date.now() - metadata.formatterStartedAt,
          contextHit: metadata.contextBefore !== null,
          expectedFieldBefore: metadata.contextBefore?.expectedField ?? null,
          expectedFieldAfter: 'LOCATION',
          memoryUsed: metadata.memoryUsed,
          commodityResolved: parsedMessage.commodity !== null,
          locationResolved: false,
          clarificationSent: true,
          queryState: ConversationQueryState.AMBIGUOUS,
        });
        return result;
      }

      if (currentResolution.selected === null) {
        const result = this.toLocationGuidanceResult(
          parsedMessage,
          formatLocationNotFound(parsedMessage.language),
        );
        logConversation(parsedMessage, result, options, {
          recordsFormatted: 0,
          staleDataWarningAdded: false,
          formatterDurationMs: Date.now() - metadata.formatterStartedAt,
          contextHit: metadata.contextBefore !== null,
          expectedFieldBefore: metadata.contextBefore?.expectedField ?? null,
          expectedFieldAfter: metadata.contextBefore?.expectedField ?? null,
          memoryUsed: metadata.memoryUsed,
          commodityResolved: parsedMessage.commodity !== null,
          locationResolved: false,
          clarificationSent: true,
          queryState: ConversationQueryState.NEEDS_LOCATION,
        });
        return result;
      }

      this.savePreferredLocation(
        options.contextKey,
        parsedMessage,
        currentResolution.selected,
      );
      const result = this.toLocationGuidanceResult(
        parsedMessage,
        formatLocationSaved(currentResolution.selected, parsedMessage.language),
      );
      logConversation(parsedMessage, result, options, {
        recordsFormatted: 0,
        staleDataWarningAdded: false,
        formatterDurationMs: Date.now() - metadata.formatterStartedAt,
        contextHit: metadata.contextBefore !== null,
        expectedFieldBefore: metadata.contextBefore?.expectedField ?? null,
        expectedFieldAfter: null,
        memoryUsed: metadata.memoryUsed,
        commodityResolved: parsedMessage.commodity !== null,
        locationResolved: true,
        clarificationSent: false,
        queryState: ConversationQueryState.UNSUPPORTED,
      });
      return result;
    }

    if (
      parsedMessage.intent === MessageIntent.GREETING ||
      parsedMessage.intent === MessageIntent.HELP ||
      (parsedMessage.intent === MessageIntent.UNKNOWN &&
        existingContext?.expectedField === null)
    ) {
      return null;
    }

    const ambiguityResolution =
      existingContext && existingContext.ambiguityCandidates.length > 0
        ? this.locationResolutionService.resolveCandidateWithText(
            existingContext.ambiguityCandidates,
            parsedMessage.normalisedMessage,
          )
        : null;

    if (ambiguityResolution?.status === 'RESOLVED') {
      const merged = this.mergeParsedMessage(parsedMessage, existingContext, {
        location: ambiguityResolution.selected,
      });
      const result = await this.respondToMergedMessage(merged, limit, options);
      logConversation(merged, result, options, {
        recordsFormatted: result.prices.length,
        staleDataWarningAdded: false,
        formatterDurationMs: Date.now() - metadata.formatterStartedAt,
        contextHit: existingContext !== null,
        expectedFieldBefore: existingContext?.expectedField ?? null,
        expectedFieldAfter: null,
        memoryUsed: metadata.memoryUsed,
        commodityResolved: true,
        locationResolved: true,
        clarificationSent: false,
        queryState: ConversationQueryState.COMPLETE,
      });
      return result;
    }

    if (currentResolution.status === 'AMBIGUOUS') {
      this.saveAmbiguity(
        options.contextKey,
        parsedMessage,
        currentResolution.candidates,
      );
      const result = this.toLocationGuidanceResult(
        parsedMessage,
        formatAmbiguousLocation(
          currentResolution.candidates,
          parsedMessage.language,
        ),
      );
      logConversation(parsedMessage, result, options, {
        recordsFormatted: 0,
        staleDataWarningAdded: false,
        formatterDurationMs: Date.now() - metadata.formatterStartedAt,
        contextHit: existingContext !== null,
        expectedFieldBefore: existingContext?.expectedField ?? null,
        expectedFieldAfter: 'LOCATION',
        memoryUsed: metadata.memoryUsed,
        commodityResolved: parsedMessage.commodity !== null,
        locationResolved: false,
        clarificationSent: true,
        queryState: ConversationQueryState.AMBIGUOUS,
      });
      return result;
    }

    const merged = this.mergeParsedMessage(parsedMessage, existingContext, {
      location: currentResolution.selected,
    });

    if (merged.intent !== MessageIntent.MANDI_PRICE) {
      return null;
    }

    if (merged.missingFields.length > 0 || merged.locationRequiresMapping) {
      const pending = this.toPendingContextResult(merged, options.contextKey);
      logConversation(merged, pending.result, options, {
        recordsFormatted: 0,
        staleDataWarningAdded: false,
        formatterDurationMs: Date.now() - metadata.formatterStartedAt,
        contextHit: existingContext !== null,
        expectedFieldBefore: existingContext?.expectedField ?? null,
        expectedFieldAfter: pending.expectedFieldAfter,
        memoryUsed: metadata.memoryUsed,
        commodityResolved: merged.commodity !== null,
        locationResolved: hasResolvedLocation(merged),
        clarificationSent: true,
        queryState: queryStateFor(merged),
      });
      return pending.result;
    }

    const result = await this.respondToMergedMessage(merged, limit, options);
    logConversation(merged, result, options, {
      recordsFormatted: result.prices.length,
      staleDataWarningAdded: false,
      formatterDurationMs: Date.now() - metadata.formatterStartedAt,
      contextHit: existingContext !== null,
      expectedFieldBefore: existingContext?.expectedField ?? null,
      expectedFieldAfter: null,
      memoryUsed: metadata.memoryUsed,
      commodityResolved: true,
      locationResolved: true,
      clarificationSent: false,
      queryState: ConversationQueryState.COMPLETE,
    });
    return result;
  }

  private mergeParsedMessage(
    parsedMessage: ParsedMessage,
    context: ConversationContext | null,
    options: { location: ResolvedLocationCandidate | null },
  ): ParsedMessage {
    const preferred = context?.preferredLocation ?? null;
    const location = options.location;
    const commodity = parsedMessage.commodity ?? context?.commodity ?? null;
    const market =
      parsedMessage.market ??
      location?.market ??
      context?.market ??
      preferred?.market ??
      null;
    const district =
      parsedMessage.district ??
      location?.district ??
      context?.district ??
      preferred?.district ??
      null;
    const state =
      parsedMessage.state ??
      location?.state ??
      context?.state ??
      preferred?.state ??
      null;
    const hasLocation = market !== null || district !== null || state !== null;
    const inferredMandiIntent =
      parsedMessage.intent === MessageIntent.MANDI_PRICE ||
      (parsedMessage.intent === MessageIntent.UNKNOWN &&
        (commodity !== null || hasLocation)) ||
      (context?.expectedField !== null &&
        context?.expectedField !== undefined &&
        (commodity !== null || hasLocation));
    const missingFields: MissingField[] = [];

    if (inferredMandiIntent && commodity === null) {
      missingFields.push('COMMODITY' as const);
    }

    if (inferredMandiIntent && !hasLocation) {
      missingFields.push('LOCATION' as const);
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
      rawLocation:
        parsedMessage.rawLocation ??
        location?.displayName ??
        context?.market ??
        null,
      missingFields,
      locationRequiresMapping: false,
    };
  }

  private async respondToMergedMessage(
    parsedMessage: ParsedMessage,
    limit: number,
    options: ConversationServiceOptions,
  ): Promise<ConversationResult> {
    const mandiResult = await this.callMandiService(
      parsedMessage,
      limit,
      options,
    );
    const { formatted } = formatMandiPriceConversation({
      parsedMessage,
      prices: mandiResult.prices,
      requestedLimit: limit,
      cacheStatus: mandiResult.cache,
      data: mandiResult.data,
    });

    if (options.contextKey) {
      this.clearPendingAfterSearch(options.contextKey);
    }

    return toConversationResult(formatted, {
      source: DATA_SOURCE.dataGovIn,
      cache: mandiResult.cache,
      data: mandiResult.data,
      externalApiCalled: true,
    });
  }

  private toPendingContextResult(
    parsedMessage: ParsedMessage,
    contextKey: string | undefined,
  ): PendingContextResult {
    const controlledParsedMessage = withControlledMissingFields(parsedMessage);

    if (contextKey) {
      this.savePendingContext(contextKey, controlledParsedMessage);
    }

    const formatted = formatClarificationConversation(controlledParsedMessage);

    return {
      result: toConversationResult(formatted, {
        source: null,
        cache: null,
        externalApiCalled: false,
      }),
      expectedFieldAfter: controlledParsedMessage.missingFields[0] ?? null,
    };
  }

  private savePendingContext(
    contextKey: string,
    parsedMessage: ParsedMessage,
  ): void {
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

  private saveAmbiguity(
    contextKey: string,
    parsedMessage: ParsedMessage,
    candidates: ResolvedLocationCandidate[],
  ): void {
    this.contextStore.upsert(contextKey, (context) => ({
      ...context,
      expectedField: 'LOCATION',
      commodity: parsedMessage.commodity ?? context.commodity,
      ambiguityCandidates: candidates,
      lastIntent: parsedMessage.intent,
      language: parsedMessage.language,
    }));
  }

  private savePreferredLocation(
    contextKey: string,
    parsedMessage: ParsedMessage,
    location: ResolvedLocationCandidate,
  ): void {
    const preferredLocation: PreferredLocation = {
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

  private clearPendingAfterSearch(contextKey: string): void {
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

  private toLocationGuidanceResult(
    parsedMessage: ParsedMessage,
    replyText: string,
  ): ConversationResult {
    return toConversationResult(
      {
        status: ConversationStatus.GUIDANCE,
        language: parsedMessage.language,
        intent: parsedMessage.intent,
        replyText,
        parsedQuery: parsedMessage,
        prices: [],
      },
      {
        source: null,
        cache: null,
        externalApiCalled: false,
      },
    );
  }

  private async callMandiService(
    parsedMessage: ParsedMessage,
    limit: number,
    options: ConversationServiceOptions,
  ): Promise<MandiPricesResult> {
    return this.mandiService.getMandiPrices(
      {
        commodity: parsedMessage.commodity ?? undefined,
        market: parsedMessage.market ?? undefined,
        district: parsedMessage.district ?? undefined,
        state: parsedMessage.state ?? undefined,
        limit,
        offset: 0,
      },
      {
        requestId: options.requestId,
      },
    );
  }
}
