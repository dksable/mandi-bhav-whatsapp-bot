export const hindiTemplates = {
  title: (commodity: string, _multiple: boolean): string =>
    `🌾 *${commodity} का मंडी भाव*`,
  mandiLabel: 'मंडी',
  commodityLabel: 'फसल',
  varietyLabel: 'किस्म',
  gradeLabel: 'ग्रेड',
  minimumPriceLabel: 'न्यूनतम भाव',
  maximumPriceLabel: 'अधिकतम भाव',
  modalPriceLabel: 'मॉडल भाव',
  rangeLabel: 'भाव सीमा',
  dataDateLabel: 'डेटा की तारीख',
  dateLabel: 'तारीख',
  sourceLabel: 'स्रोत',
  source: 'data.gov.in',
  unit: 'प्रति क्विंटल',
  unavailable: 'उपलब्ध नहीं',
  noData: 'इस खोज के लिए मंडी भाव उपलब्ध नहीं मिला।',
  missingCommodity:
    'कृपया फसल का नाम भी लिखें।\n\nउदाहरण:\nइंदौर मंडी में गेहूं का भाव',
  missingLocation:
    'कृपया मंडी, शहर या जिले का नाम भी लिखें।\n\nउदाहरण:\nइंदौर मंडी में गेहूं का भाव',
  missingBoth:
    'कृपया फसल और मंडी का नाम लिखें।\n\nउदाहरण:\nइंदौर मंडी में गेहूं का भाव',
  greeting:
    'नमस्ते 🙏\n\nमंडी भाव जानने के लिए फसल और मंडी का नाम लिखें।\n\nउदाहरण:\nइंदौर मंडी में गेहूं का भाव',
  help: '*मंडी भाव कैसे देखें?*\n\nफसल और मंडी का नाम एक साथ लिखें।\n\nउदाहरण:\n• इंदौर मंडी गेहूं\n• नाशिक मंडी प्याज\n• जयपुर मंडी सरसों',
  unsupported:
    'अभी मैं केवल मंडी भाव बता सकता हूं।\n\nउदाहरण:\nइंदौर मंडी में गेहूं का भाव',
  timeout:
    'मंडी डेटा सेवा से जवाब मिलने में समय लग रहा है।\n\nकृपया कुछ देर बाद दोबारा कोशिश करें।',
  externalUnavailable:
    'मंडी भाव सेवा अभी उपलब्ध नहीं है।\n\nकृपया कुछ देर बाद दोबारा कोशिश करें।',
  genericError:
    'मंडी भाव का जवाब बनाते समय समस्या हुई।\n\nकृपया कुछ देर बाद दोबारा कोशिश करें।',
  retryLater: 'कृपया कुछ देर बाद दोबारा कोशिश करें।',
  additionalResults: (count: number): string =>
    `${count} और result उपलब्ध हैं।`,
  refineSearchSuggestion: 'कृपया मंडी, जिला या फसल का सही नाम लिखें।',
  staleDataWarning: 'ℹ️ यह उपलब्ध नवीनतम डेटा है; तारीख ऊपर दी गई है।',
  examples: {
    exact: 'उदाहरण: इंदौर मंडी गेहूं का भाव',
  },
} as const;
