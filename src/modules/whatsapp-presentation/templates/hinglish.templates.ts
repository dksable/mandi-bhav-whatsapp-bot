export const hinglishPresentationTemplates = {
  mandiTitle: (commodity: string): string => `🌾 *${commodity} ka Mandi Bhav*`,
  marketSuffix: 'Mandi',
  modalLabel: 'Modal Price',
  priceLabel: 'Price',
  rangeLabel: 'Price Range',
  varietyLabel: 'Variety',
  gradeLabel: 'Grade',
  dataDateLabel: 'Data Date',
  sourceLabel: 'Source',
  unit: 'per quintal',
  oldDataNote: 'ℹ️ Ye latest available record hai. Data date upar di gayi hai.',
  staleCacheNote:
    'ℹ️ Ye recently available record hai. Data date upar di gayi hai.',
  moreRecords: (count: number): string =>
    `ℹ️ ${count} aur records available hain.`,
  exactMarketSuggestion: 'Exact mandi ka naam bhejein.',
  noDataTitle: '🔎 *Mandi bhav record nahi mila*',
  commodityLabel: 'Fasal',
  locationLabel: 'Location',
  noDataTips:
    'Kripya:\n• Mandi ka doosra naam bhejein\n• District ya state likhein\n• Fasal ki spelling check karein',
  noDataExample: 'Example:\n“Indore mandi me gehu ka bhav”',
  missingCommodity:
    '🌾 Kis fasal ka bhav chahiye?\n\nExample:\n“Gehu”\n“Pyaaz”\n“Soyabean”',
  missingLocation:
    '📍 Kis mandi, city ya district ka bhav chahiye?\n\nExample:\n“Indore mandi”\n“Nashik”\n“Azadpur”',
  ambiguityCommodityTitle: '🌾 *Ek se zyada fasal options mile:*',
  ambiguityLocationTitle: '📍 *Ek se zyada locations mili:*',
  chooseOption: 'Kripya option number bhejein.',
  chooseLocation: 'Kripya option number ya state ka naam bhejein.',
  serviceUnavailable:
    '⚠️ Mandi bhav service abhi available nahi hai.\n\nKripya thodi der baad dobara try karein.',
  voiceFailure:
    '⚠️ Voice note samajhne me problem hui.\n\nKripya dobara voice note bhejein ya text message likhein.',
} as const;
