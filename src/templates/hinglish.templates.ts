export const hinglishTemplates = {
  title: (commodity: string, multiple: boolean): string =>
    `🌾 *${commodity} ka Mandi Bhav${multiple ? '' : ''}*`,
  mandiLabel: 'Mandi',
  commodityLabel: 'Fasal',
  varietyLabel: 'Variety',
  gradeLabel: 'Grade',
  minimumPriceLabel: 'Minimum',
  maximumPriceLabel: 'Maximum',
  modalPriceLabel: 'Modal',
  rangeLabel: 'Range',
  dataDateLabel: 'Data date',
  dateLabel: 'Date',
  sourceLabel: 'Source',
  source: 'data.gov.in',
  unit: 'per quintal',
  unavailable: 'Available nahi hai',
  noData: 'Is search ke liye mandi bhav nahi mila.',
  missingCommodity:
    'Kripya fasal ka naam bhi likhein.\n\nExample:\nIndore mandi me gehu ka bhav',
  missingLocation:
    'Kripya mandi, city ya district ka naam bhi likhein.\n\nExample:\nIndore mandi me gehu ka bhav',
  missingBoth:
    'Kripya fasal aur mandi ka naam likhein.\n\nExample:\nIndore mandi me gehu ka bhav',
  greeting:
    'Namaste 🙏\n\nMandi bhav dekhne ke liye fasal aur mandi ka naam likhein.\n\nExample:\nIndore mandi me gehu ka bhav',
  help: '*Mandi bhav kaise dekhein?*\n\nFasal aur mandi ka naam ek saath likhein.\n\nExamples:\n• Indore mandi gehu\n• Nashik mandi pyaz\n• Jaipur mandi sarson',
  unsupported:
    'Abhi main sirf mandi bhav bata sakta hoon.\n\nExample:\nIndore mandi me gehu ka bhav',
  timeout:
    'Mandi data service se response aane me zyada time lag raha hai.\n\nKripya thodi der baad dobara try karein.',
  externalUnavailable:
    'Mandi bhav service abhi available nahi hai.\n\nKripya thodi der baad dobara try karein.',
  genericError:
    'Mandi bhav reply banate waqt kuch problem hui.\n\nKripya thodi der baad dobara try karein.',
  retryLater: 'Kripya thodi der baad dobara try karein.',
  additionalResults: (count: number): string =>
    `${count} aur result${count === 1 ? '' : 's'} available hain.`,
  refineSearchSuggestion: 'Mandi, district ya fasal ka exact naam likhein.',
  staleDataWarning: 'ℹ️ Ye latest available data hai; date upar di gayi hai.',
  examples: {
    exact: 'Example: Indore mandi gehu ka bhav',
  },
} as const;
