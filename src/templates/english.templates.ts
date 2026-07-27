export const englishTemplates = {
  title: (commodity: string, multiple: boolean): string =>
    `🌾 *${commodity} Mandi Price${multiple ? 's' : ''}*`,
  mandiLabel: 'Market',
  commodityLabel: 'Commodity',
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
  unavailable: 'Unavailable',
  noData: 'No mandi price data was found for this search.',
  missingCommodity:
    'Please provide the commodity name.\n\nExample:\nWheat price in Indore mandi',
  missingLocation:
    'Please provide the market, city or district name.\n\nExample:\nWheat price in Indore mandi',
  missingBoth:
    'Please provide the commodity and market name.\n\nExample:\nWheat price in Indore mandi',
  greeting:
    'Hello 👋\n\nEnter the commodity and market name to check mandi prices.\n\nExample:\nWheat price in Indore mandi',
  help: '*How to check mandi prices*\n\nEnter the commodity and market name together.\n\nExamples:\n• Wheat Indore mandi\n• Onion Nashik market\n• Mustard Jaipur mandi',
  unsupported:
    'Currently, I can only provide mandi prices.\n\nExample:\nWheat price in Indore mandi',
  timeout:
    'The mandi data service is taking too long to respond.\n\nPlease try again later.',
  externalUnavailable:
    'The mandi price service is currently unavailable.\n\nPlease try again later.',
  genericError:
    'Something went wrong while preparing the mandi price reply.\n\nPlease try again later.',
  retryLater: 'Please try again later.',
  additionalResults: (count: number): string =>
    `${count} more result${count === 1 ? '' : 's'} available.`,
  refineSearchSuggestion:
    'Please enter the exact market, district or commodity name.',
  staleDataWarning:
    'ℹ️ This is the latest available data; the date is shown above.',
  examples: {
    exact: 'Example: Wheat price in Indore mandi',
  },
} as const;
