import { MessageLanguage } from '../../../types/message.types.js';
import {
  formatPresentationAmbiguity,
  formatPresentationMissingCommodity,
  formatPresentationMissingLocation,
  formatPresentationNoData,
} from '../formatters/clarification.formatter.js';
import {
  formatPresentationServiceUnavailable,
  formatPresentationVoiceFailure,
} from '../formatters/mandi-error.formatter.js';
import { formatMultipleMandiReply } from '../formatters/mandi-multiple-results.formatter.js';
import { formatSingleMandiReply } from '../formatters/mandi-single-result.formatter.js';
import type {
  AmbiguityReplyInput,
  MandiReplyInput,
  NoDataReplyInput,
  NormalizedMandiReplyPrice,
  WhatsAppPresentationLanguage,
} from '../types/whatsapp-presentation.types.js';

export class WhatsAppPresentationService {
  public formatSingleMandiResult(input: MandiReplyInput): string {
    return formatSingleMandiReply(input);
  }

  public formatMultipleMandiResults(input: MandiReplyInput): {
    message: string;
    shownResults: NormalizedMandiReplyPrice[];
  } {
    return formatMultipleMandiReply(input);
  }

  public formatNoData(input: NoDataReplyInput): string {
    return formatPresentationNoData(input);
  }

  public formatMissingCommodity(
    language: WhatsAppPresentationLanguage,
  ): string {
    return formatPresentationMissingCommodity(language);
  }

  public formatMissingLocation(language: WhatsAppPresentationLanguage): string {
    return formatPresentationMissingLocation(language);
  }

  public formatAmbiguity(input: AmbiguityReplyInput): string {
    return formatPresentationAmbiguity(input);
  }

  public formatServiceUnavailable(
    language: WhatsAppPresentationLanguage,
  ): string {
    return formatPresentationServiceUnavailable(language);
  }

  public formatVoiceFailure(language: WhatsAppPresentationLanguage): string {
    return formatPresentationVoiceFailure(language);
  }
}

export const normalizePresentationLanguage = (
  language: MessageLanguage,
): WhatsAppPresentationLanguage => {
  if (
    language === MessageLanguage.HINDI ||
    language === MessageLanguage.ENGLISH
  ) {
    return language;
  }

  return MessageLanguage.HINGLISH;
};

export const whatsappPresentationService = new WhatsAppPresentationService();
