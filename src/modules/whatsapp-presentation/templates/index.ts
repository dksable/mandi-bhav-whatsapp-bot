import { MessageLanguage } from '../../../types/message.types.js';
import { englishPresentationTemplates } from './english.templates.js';
import { hindiPresentationTemplates } from './hindi.templates.js';
import { hinglishPresentationTemplates } from './hinglish.templates.js';

export type WhatsAppPresentationTemplates = {
  mandiTitle: (commodity: string) => string;
  marketSuffix: string;
  modalLabel: string;
  priceLabel: string;
  rangeLabel: string;
  varietyLabel: string;
  gradeLabel: string;
  dataDateLabel: string;
  sourceLabel: string;
  unit: string;
  oldDataNote: string;
  staleCacheNote: string;
  latestAvailableFallbackNote: string;
  oldFallbackNote: string;
  veryOldFallbackNote: string;
  districtFallbackNote: string;
  stateFallbackNote: string;
  publishUpdateNote: string;
  moreRecords: (count: number) => string;
  exactMarketSuggestion: string;
  noDataTitle: string;
  commodityLabel: string;
  locationLabel: string;
  noDataTips: string;
  noDataExample: string;
  missingCommodity: string;
  missingLocation: string;
  ambiguityCommodityTitle: string;
  ambiguityLocationTitle: string;
  chooseOption: string;
  chooseLocation: string;
  serviceUnavailable: string;
  voiceFailure: string;
};

export const getPresentationTemplates = (
  language: MessageLanguage,
): WhatsAppPresentationTemplates => {
  if (language === MessageLanguage.HINDI) {
    return hindiPresentationTemplates;
  }

  if (language === MessageLanguage.ENGLISH) {
    return englishPresentationTemplates;
  }

  return hinglishPresentationTemplates;
};
