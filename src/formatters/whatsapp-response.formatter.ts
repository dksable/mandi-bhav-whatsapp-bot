import { formatClarificationResponse } from './clarification.formatter.js';
import { env } from '../config/env.js';
import {
  formatMultipleMandiPrices,
  formatNoDataResponse,
  formatSingleMandiPrice,
  getCommodityDisplayName,
  getLocationDisplayName,
  getPriceConversationStatus,
  shouldUseSingleResultFormat,
} from './mandi-price.formatter.js';
import { formatGuidanceResponse } from './guidance.formatter.js';
import type { CacheStatus, MandiPrice } from '../types/mandi.types.js';
import type { MandiDataMetadata } from '../types/mandi.types.js';
import {
  normalizePresentationLanguage,
  whatsappPresentationService,
} from '../modules/whatsapp-presentation/services/whatsapp-presentation.service.js';
import type {
  MandiReplyInput,
  NormalizedMandiReplyPrice,
} from '../modules/whatsapp-presentation/types/whatsapp-presentation.types.js';
import { calculateFreshnessState } from '../modules/whatsapp-presentation/formatters/date.formatter.js';
import { MessageIntent, type ParsedMessage } from '../types/message.types.js';
import {
  ConversationStatus,
  type FormattedConversationResponse,
} from '../types/conversation.types.js';

type FormatPriceResultOptions = {
  parsedMessage: ParsedMessage;
  prices: MandiPrice[];
  requestedLimit: number;
  cacheStatus?: CacheStatus | undefined;
  data?: MandiDataMetadata | undefined;
};

export type FormatterMetadata = {
  staleDataWarningAdded: boolean;
  recordsFormatted: number;
  formatterSelected: 'BETTER_REPLY_UI' | 'LEGACY';
};

const formatterSelected = (): FormatterMetadata['formatterSelected'] =>
  env.whatsapp.betterReplyUiEnabled ? 'BETTER_REPLY_UI' : 'LEGACY';

export const formatGuidanceConversation = (
  parsedMessage: ParsedMessage,
): FormattedConversationResponse => ({
  status:
    parsedMessage.intent === MessageIntent.UNKNOWN
      ? ConversationStatus.UNSUPPORTED_INTENT
      : ConversationStatus.GUIDANCE,
  language: parsedMessage.language,
  intent: parsedMessage.intent,
  replyText: formatGuidanceResponse(parsedMessage),
  parsedQuery: parsedMessage,
  prices: [],
});

export const formatClarificationConversation = (
  parsedMessage: ParsedMessage,
): FormattedConversationResponse => {
  const presentationLanguage = normalizePresentationLanguage(
    parsedMessage.language,
  );
  const replyText = env.whatsapp.betterReplyUiEnabled
    ? parsedMessage.missingFields.includes('COMMODITY')
      ? whatsappPresentationService.formatMissingCommodity(presentationLanguage)
      : whatsappPresentationService.formatMissingLocation(presentationLanguage)
    : formatClarificationResponse(parsedMessage);

  return {
    status: ConversationStatus.NEEDS_CLARIFICATION,
    language: parsedMessage.language,
    intent: parsedMessage.intent,
    replyText,
    parsedQuery: parsedMessage,
    prices: [],
  };
};

export const formatMandiPriceConversation = (
  options: FormatPriceResultOptions,
): {
  formatted: FormattedConversationResponse;
  metadata: FormatterMetadata;
} => {
  const status = getPriceConversationStatus(
    options.prices,
    options.parsedMessage,
  );

  if (status === ConversationStatus.NO_DATA) {
    const replyText = env.whatsapp.betterReplyUiEnabled
      ? whatsappPresentationService.formatNoData({
          language: normalizePresentationLanguage(
            options.parsedMessage.language,
          ),
          commodity:
            options.parsedMessage.commodity !== null
              ? getCommodityDisplayName(
                  options.parsedMessage.commodity,
                  options.parsedMessage.language,
                )
              : null,
          location: getDisplayLocation(options.parsedMessage),
        })
      : formatNoDataResponse(options.parsedMessage);

    return {
      formatted: {
        status,
        language: options.parsedMessage.language,
        intent: options.parsedMessage.intent,
        replyText,
        parsedQuery: options.parsedMessage,
        prices: [],
      },
      metadata: {
        staleDataWarningAdded: false,
        recordsFormatted: 0,
        formatterSelected: formatterSelected(),
      },
    };
  }

  if (shouldUseSingleResultFormat(options.prices, options.parsedMessage)) {
    const [price] = options.prices;

    if (!price) {
      throw new Error('Expected at least one mandi price record');
    }

    const formatted = env.whatsapp.betterReplyUiEnabled
      ? {
          replyText: whatsappPresentationService.formatSingleMandiResult(
            toMandiReplyInput(options, [price]),
          ),
          staleDataWarningAdded: hasStaleDataWarning(options, [price]),
        }
      : formatSingleMandiPrice(price, options.parsedMessage);

    return {
      formatted: {
        status: ConversationStatus.DATA_FOUND,
        language: options.parsedMessage.language,
        intent: options.parsedMessage.intent,
        replyText: formatted.replyText,
        parsedQuery: options.parsedMessage,
        prices: [price],
      },
      metadata: {
        staleDataWarningAdded: formatted.staleDataWarningAdded,
        recordsFormatted: 1,
        formatterSelected: formatterSelected(),
      },
    };
  }

  const formatted = env.whatsapp.betterReplyUiEnabled
    ? toPresentationMultipleResult(options)
    : formatMultipleMandiPrices(
        options.prices,
        options.parsedMessage,
        options.requestedLimit,
      );

  return {
    formatted: {
      status: ConversationStatus.MULTIPLE_RESULTS,
      language: options.parsedMessage.language,
      intent: options.parsedMessage.intent,
      replyText: formatted.replyText,
      parsedQuery: options.parsedMessage,
      prices: formatted.shownPrices,
    },
    metadata: {
      staleDataWarningAdded: formatted.staleDataWarningAdded,
      recordsFormatted: formatted.shownPrices.length,
      formatterSelected: formatterSelected(),
    },
  };
};

const toPresentationMultipleResult = (
  options: FormatPriceResultOptions,
): {
  replyText: string;
  shownPrices: MandiPrice[];
  staleDataWarningAdded: boolean;
} => {
  const input = toMandiReplyInput(options, options.prices);
  const formatted =
    whatsappPresentationService.formatMultipleMandiResults(input);

  return {
    replyText: formatted.message,
    shownPrices: options.prices.slice(0, formatted.shownResults.length),
    staleDataWarningAdded: hasStaleDataWarning(
      options,
      options.prices.slice(0, formatted.shownResults.length),
    ),
  };
};

const toMandiReplyInput = (
  options: FormatPriceResultOptions,
  prices: MandiPrice[],
): MandiReplyInput => ({
  language: normalizePresentationLanguage(options.parsedMessage.language),
  commodity: getCommodityDisplayName(
    options.parsedMessage.commodity ?? prices[0]?.commodity ?? 'Mandi',
    options.parsedMessage.language,
  ),
  queryLocation: getDisplayLocation(options.parsedMessage),
  results: prices.map((price) =>
    toNormalizedMandiReplyPrice(price, options.parsedMessage),
  ),
  totalCount: options.prices.length,
  source: 'data.gov.in',
  cacheStatus: options.cacheStatus,
  data: options.data,
  fallbackLevel: options.data?.fallbackLevel,
  requestedMarket:
    options.parsedMessage.market !== null
      ? getLocationDisplayName(
          options.parsedMessage.market,
          options.parsedMessage.language,
        )
      : null,
  requestedDistrict:
    options.parsedMessage.district !== null
      ? getLocationDisplayName(
          options.parsedMessage.district,
          options.parsedMessage.language,
        )
      : null,
  requestedState:
    options.parsedMessage.state !== null
      ? getLocationDisplayName(
          options.parsedMessage.state,
          options.parsedMessage.language,
        )
      : null,
});

const toNormalizedMandiReplyPrice = (
  price: MandiPrice,
  parsedMessage: ParsedMessage,
): NormalizedMandiReplyPrice => ({
  commodity: getCommodityDisplayName(price.commodity, parsedMessage.language),
  variety: price.variety,
  market: getLocationDisplayName(price.market, parsedMessage.language),
  district: price.district
    ? getLocationDisplayName(price.district, parsedMessage.language)
    : null,
  state: price.state
    ? getLocationDisplayName(price.state, parsedMessage.language)
    : null,
  price: {
    min: price.minimumPrice,
    max: price.maximumPrice,
    modal: price.modalPrice,
  },
  arrivalDate: price.arrivalDate,
  grade: price.grade,
});

const getDisplayLocation = (parsedMessage: ParsedMessage): string | null => {
  const location =
    parsedMessage.market ?? parsedMessage.district ?? parsedMessage.state;

  if (location === null) {
    return parsedMessage.rawLocation;
  }

  return getLocationDisplayName(location, parsedMessage.language);
};

const hasStaleDataWarning = (
  options: FormatPriceResultOptions,
  prices: MandiPrice[],
): boolean =>
  options.cacheStatus === 'STALE' ||
  prices.some((price) => calculateFreshnessState(price.arrivalDate) === 'OLD');
