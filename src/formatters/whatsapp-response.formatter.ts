import { formatClarificationResponse } from './clarification.formatter.js';
import {
  formatMultipleMandiPrices,
  formatNoDataResponse,
  formatSingleMandiPrice,
  getPriceConversationStatus,
  shouldUseSingleResultFormat,
} from './mandi-price.formatter.js';
import { formatGuidanceResponse } from './guidance.formatter.js';
import type { MandiPrice } from '../types/mandi.types.js';
import { MessageIntent, type ParsedMessage } from '../types/message.types.js';
import {
  ConversationStatus,
  type FormattedConversationResponse,
} from '../types/conversation.types.js';

type FormatPriceResultOptions = {
  parsedMessage: ParsedMessage;
  prices: MandiPrice[];
  requestedLimit: number;
};

export type FormatterMetadata = {
  staleDataWarningAdded: boolean;
  recordsFormatted: number;
};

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
): FormattedConversationResponse => ({
  status: ConversationStatus.NEEDS_CLARIFICATION,
  language: parsedMessage.language,
  intent: parsedMessage.intent,
  replyText: formatClarificationResponse(parsedMessage),
  parsedQuery: parsedMessage,
  prices: [],
});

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
    return {
      formatted: {
        status,
        language: options.parsedMessage.language,
        intent: options.parsedMessage.intent,
        replyText: formatNoDataResponse(options.parsedMessage),
        parsedQuery: options.parsedMessage,
        prices: [],
      },
      metadata: {
        staleDataWarningAdded: false,
        recordsFormatted: 0,
      },
    };
  }

  if (shouldUseSingleResultFormat(options.prices, options.parsedMessage)) {
    const [price] = options.prices;

    if (!price) {
      throw new Error('Expected at least one mandi price record');
    }

    const formatted = formatSingleMandiPrice(price, options.parsedMessage);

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
      },
    };
  }

  const formatted = formatMultipleMandiPrices(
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
    },
  };
};
