export const hindiPresentationTemplates = {
  mandiTitle: (commodity: string): string => `🌾 *${commodity} का मंडी भाव*`,
  marketSuffix: 'मंडी',
  modalLabel: 'मुख्य भाव',
  priceLabel: 'भाव',
  rangeLabel: 'भाव सीमा',
  varietyLabel: 'किस्म',
  gradeLabel: 'ग्रेड',
  dataDateLabel: 'डेटा की तारीख',
  sourceLabel: 'स्रोत',
  unit: 'प्रति क्विंटल',
  oldDataNote: 'ℹ️ यह नवीनतम उपलब्ध रिकॉर्ड है। डेटा की तारीख ऊपर दी गई है।',
  staleCacheNote:
    'ℹ️ यह हाल ही का उपलब्ध रिकॉर्ड है। डेटा की तारीख ऊपर दी गई है।',
  moreRecords: (count: number): string => `ℹ️ ${count} और रिकॉर्ड उपलब्ध हैं।`,
  exactMarketSuggestion: 'सटीक मंडी का नाम भेजें।',
  noDataTitle: '🔎 *कोई मंडी भाव रिकॉर्ड नहीं मिला*',
  commodityLabel: 'फसल',
  locationLabel: 'स्थान',
  noDataTips:
    'कृपया:\n• मंडी का दूसरा नाम भेजें\n• जिला या राज्य लिखें\n• फसल की स्पेलिंग जांचें',
  noDataExample: 'उदाहरण:\n“इंदौर मंडी में गेहूं का भाव”',
  missingCommodity:
    '🌾 किस फसल का भाव जानना चाहते हैं?\n\nउदाहरण:\n“गेहूं”\n“प्याज”\n“सोयाबीन”',
  missingLocation:
    '📍 किस मंडी, शहर या जिले का भाव चाहिए?\n\nउदाहरण:\n“इंदौर मंडी”\n“नाशिक”\n“आजादपुर”',
  ambiguityCommodityTitle: '🌾 *एक से ज्यादा फसल विकल्प मिले:*',
  ambiguityLocationTitle: '📍 *एक से ज्यादा स्थान मिले:*',
  chooseOption: 'कृपया option number भेजें।',
  chooseLocation: 'कृपया option number या state का नाम भेजें।',
  serviceUnavailable:
    '⚠️ मंडी भाव सेवा अभी उपलब्ध नहीं है।\n\nकृपया थोड़ी देर बाद दोबारा प्रयास करें।',
  voiceFailure:
    '⚠️ Voice note समझने में समस्या हुई।\n\nकृपया दोबारा voice note भेजें या text message लिखें।',
} as const;
