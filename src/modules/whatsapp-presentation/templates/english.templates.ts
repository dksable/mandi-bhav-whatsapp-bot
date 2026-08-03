export const englishPresentationTemplates = {
  mandiTitle: (commodity: string): string => `🌾 *${commodity} Mandi Price*`,
  marketSuffix: 'Market',
  modalLabel: 'Modal Price',
  priceLabel: 'Price',
  rangeLabel: 'Price Range',
  varietyLabel: 'Variety',
  gradeLabel: 'Grade',
  dataDateLabel: 'Data Date',
  sourceLabel: 'Source',
  unit: 'per quintal',
  oldDataNote:
    'ℹ️ This is the latest available record. The data date is shown above.',
  staleCacheNote:
    'ℹ️ This is a recently available record. The data date is shown above.',
  latestAvailableFallbackNote:
    "ℹ️ Today's updated record is not available yet.\nThis is the latest available mandi record.",
  oldFallbackNote:
    '⚠️ This record is a few days old. The data date is shown above.',
  veryOldFallbackNote:
    '⚠️ This record may be quite old. Please do not treat it as the current price. Try again later.',
  districtFallbackNote:
    'ℹ️ An exact cached record for the requested market was not found. Showing the latest available record from the same district.',
  stateFallbackNote:
    'ℹ️ An exact cached record for the requested market/district was not found. Showing the latest available record from the same state.',
  publishUpdateNote:
    'New data will update automatically after it is published by the mandi.',
  moreRecords: (count: number): string =>
    `ℹ️ ${count} more records are available.`,
  exactMarketSuggestion: 'Send the exact market name for a specific result.',
  noDataTitle: '🔎 *No mandi-price record was found*',
  commodityLabel: 'Commodity',
  locationLabel: 'Location',
  noDataTips:
    'Try:\n• A different market name\n• Adding the district or state\n• Checking the commodity spelling',
  noDataExample: 'Example:\n“Wheat price in Indore mandi”',
  missingCommodity:
    '🌾 Which commodity price would you like?\n\nExamples:\n“Wheat”\n“Onion”\n“Soybean”',
  missingLocation:
    '📍 Which market, city, or district should I check?\n\nExamples:\n“Indore market”\n“Nashik”\n“Azadpur”',
  ambiguityCommodityTitle: '🌾 *More than one commodity matched:*',
  ambiguityLocationTitle: '📍 *More than one location matched:*',
  chooseOption: 'Please send the option number.',
  chooseLocation: 'Please send the option number or state name.',
  serviceUnavailable:
    '⚠️ The mandi-price service is temporarily unavailable.\n\nPlease try again shortly.',
  voiceFailure:
    '⚠️ I could not understand the voice note.\n\nPlease send it again or type your message.',
} as const;
