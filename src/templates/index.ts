import { englishTemplates } from './english.templates.js';
import { hindiTemplates } from './hindi.templates.js';
import { hinglishTemplates } from './hinglish.templates.js';
import { MessageLanguage } from '../types/message.types.js';

export type ResponseTemplates = {
  title: (commodity: string, multiple: boolean) => string;
  mandiLabel: string;
  commodityLabel: string;
  varietyLabel: string;
  gradeLabel: string;
  minimumPriceLabel: string;
  maximumPriceLabel: string;
  modalPriceLabel: string;
  rangeLabel: string;
  dataDateLabel: string;
  dateLabel: string;
  sourceLabel: string;
  source: string;
  unit: string;
  unavailable: string;
  noData: string;
  missingCommodity: string;
  missingLocation: string;
  missingBoth: string;
  greeting: string;
  help: string;
  unsupported: string;
  timeout: string;
  externalUnavailable: string;
  genericError: string;
  retryLater: string;
  additionalResults: (count: number) => string;
  refineSearchSuggestion: string;
  staleDataWarning: string;
  examples: {
    exact: string;
  };
};

export const getTemplates = (language: MessageLanguage): ResponseTemplates => {
  if (language === MessageLanguage.HINDI) {
    return hindiTemplates;
  }

  if (language === MessageLanguage.HINGLISH) {
    return hinglishTemplates;
  }

  return englishTemplates;
};
