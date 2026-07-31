import { DATA_SOURCE } from '../config/constants.js';
import { AppError } from '../errors/app-error.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import { parseMessage } from '../parsers/message.parser.js';
import { MandiService } from './mandi.service.js';
import {
  getDataFoundMessage,
  getGreetingTemplate,
  getHelpTemplate,
  getExternalDataUnavailableMessage,
  getMissingFieldsTemplate,
  getNoDataMessage,
  getUnsupportedTemplate,
} from './message-response.templates.js';
import {
  MessageIntent,
  type ParsedMessage,
  type ParserResponseStatus,
} from '../types/message.types.js';
import type { MandiPricesResult } from '../types/mandi.types.js';
import { logger } from '../utils/logger.js';

type MessageServiceOptions = {
  requestId: string;
};

type GuidanceResult = {
  message: string;
  data: Record<string, unknown>;
  meta?: Record<string, unknown>;
};

type SearchResult = GuidanceResult;

const toParsedQueryResponse = (parsedMessage: ParsedMessage) => ({
  intent: parsedMessage.intent,
  language: parsedMessage.language,
  commodity: parsedMessage.commodity,
  market: parsedMessage.market,
  district: parsedMessage.district,
  state: parsedMessage.state,
  missingFields: parsedMessage.missingFields,
  confidence: parsedMessage.confidence,
});

const logParserResult = (
  parsedMessage: ParsedMessage,
  options: MessageServiceOptions,
  governmentApiCalled: boolean,
  processingTimeMs: number,
): void => {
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
  public constructor(private readonly mandiService = new MandiService()) {}

  public parse(message: string, options: MessageServiceOptions): ParsedMessage {
    const startedAt = Date.now();
    const parsedMessage = parseMessage(message);

    logParserResult(parsedMessage, options, false, Date.now() - startedAt);

    return parsedMessage;
  }

  public async search(
    message: string,
    limit: number,
    options: MessageServiceOptions,
  ): Promise<SearchResult> {
    const startedAt = Date.now();
    const parsedMessage = parseMessage(message);

    if (parsedMessage.intent === MessageIntent.GREETING) {
      const template = getGreetingTemplate(parsedMessage.language);
      logParserResult(parsedMessage, options, false, Date.now() - startedAt);

      return {
        message: template.message,
        data: {
          status: 'GUIDANCE' satisfies ParserResponseStatus,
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
          status: 'GUIDANCE' satisfies ParserResponseStatus,
          intent: parsedMessage.intent,
          language: parsedMessage.language,
          examples: template.examples,
          suggestion: template.suggestion,
        },
      };
    }

    if (parsedMessage.intent !== MessageIntent.MANDI_PRICE) {
      const template = getUnsupportedTemplate(parsedMessage.language);
      logParserResult(parsedMessage, options, false, Date.now() - startedAt);

      return {
        message: template.message,
        data: {
          status: 'UNSUPPORTED_INTENT' satisfies ParserResponseStatus,
          intent: parsedMessage.intent,
          language: parsedMessage.language,
          supportedFeature: 'MANDI_PRICE',
          suggestion: template.suggestion,
        },
      };
    }

    if (parsedMessage.missingFields.length > 0) {
      const template = getMissingFieldsTemplate(
        parsedMessage.language,
        parsedMessage.missingFields,
      );
      logParserResult(parsedMessage, options, false, Date.now() - startedAt);

      return {
        message: template.message,
        data: {
          status: 'NEEDS_CLARIFICATION' satisfies ParserResponseStatus,
          parsedQuery: toParsedQueryResponse(parsedMessage),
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
          status: 'NEEDS_CLARIFICATION' satisfies ParserResponseStatus,
          parsedQuery: toParsedQueryResponse(parsedMessage),
          suggestion: template.suggestion,
        },
      };
    }

    try {
      const mandiResult = await this.callMandiService(
        parsedMessage,
        limit,
        options,
      );
      logParserResult(parsedMessage, options, true, Date.now() - startedAt);

      return this.toSearchResult(parsedMessage, mandiResult, options.requestId);
    } catch (error) {
      if (error instanceof ExternalServiceError) {
        logParserResult(parsedMessage, options, true, Date.now() - startedAt);
        throw new AppError(
          getExternalDataUnavailableMessage(parsedMessage.language),
          error.statusCode,
        );
      }

      throw error instanceof Error
        ? error
        : new AppError('Unexpected message search error');
    }
  }

  private async callMandiService(
    parsedMessage: ParsedMessage,
    limit: number,
    options: MessageServiceOptions,
  ): Promise<MandiPricesResult> {
    const hasLocation =
      parsedMessage.market !== null ||
      parsedMessage.district !== null ||
      parsedMessage.state !== null;

    if (parsedMessage.commodity === null || !hasLocation) {
      throw new AppError('Parsed mandi query is incomplete', 500);
    }

    return this.mandiService.getMandiPrices(
      {
        commodity: parsedMessage.commodity,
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

  private toSearchResult(
    parsedMessage: ParsedMessage,
    mandiResult: MandiPricesResult,
    requestId: string,
  ): SearchResult {
    const message =
      mandiResult.count === 0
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
      },
    };
  }
}
