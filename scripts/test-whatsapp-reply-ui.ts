import { MessageLanguage } from '../src/types/message.types.js';
import { whatsappPresentationService } from '../src/modules/whatsapp-presentation/services/whatsapp-presentation.service.js';
import type {
  MandiReplyInput,
  NormalizedMandiReplyPrice,
} from '../src/modules/whatsapp-presentation/types/whatsapp-presentation.types.js';

const sampleResults: NormalizedMandiReplyPrice[] = [
  {
    commodity: 'Wheat',
    variety: 'Lokwan',
    market: 'Indore',
    district: 'Indore',
    state: 'Madhya Pradesh',
    price: { min: 2400, max: 2550, modal: 2480 },
    arrivalDate: '30/07/2026',
    grade: 'FAQ',
  },
  {
    commodity: 'Wheat',
    variety: null,
    market: 'Sanwer',
    district: 'Indore',
    state: 'Madhya Pradesh',
    price: { min: 2350, max: 2500, modal: 2430 },
    arrivalDate: '30/07/2026',
    grade: null,
  },
  {
    commodity: 'Wheat',
    variety: null,
    market: 'Dewas',
    district: 'Dewas',
    state: 'Madhya Pradesh',
    price: { min: 2300, max: 2450, modal: 2390 },
    arrivalDate: '29/07/2026',
    grade: null,
  },
  {
    commodity: 'Wheat',
    variety: null,
    market: 'Ujjain',
    district: 'Ujjain',
    state: 'Madhya Pradesh',
    price: { min: 2280, max: 2440, modal: 2375 },
    arrivalDate: '29/07/2026',
    grade: null,
  },
];

const buildInput = (
  language:
    MessageLanguage.HINDI | MessageLanguage.HINGLISH | MessageLanguage.ENGLISH,
  results = sampleResults.slice(0, 1),
): MandiReplyInput => ({
  language,
  commodity:
    language === MessageLanguage.HINDI
      ? 'गेहूं'
      : language === MessageLanguage.HINGLISH
        ? 'Gehu'
        : 'Wheat',
  queryLocation: 'Indore',
  results,
  totalCount: sampleResults.length,
  source: 'data.gov.in',
  requestedMarket: 'Indore',
  requestedDistrict: 'Indore',
  requestedState: 'Madhya Pradesh',
});

const scenario = process.argv[2] ?? 'single-hinglish';

const message = (() => {
  if (scenario === 'single-hi') {
    return whatsappPresentationService.formatSingleMandiResult(
      buildInput(MessageLanguage.HINDI),
    );
  }

  if (scenario === 'single-en') {
    return whatsappPresentationService.formatSingleMandiResult(
      buildInput(MessageLanguage.ENGLISH),
    );
  }

  if (scenario === 'multiple') {
    return whatsappPresentationService.formatMultipleMandiResults(
      buildInput(MessageLanguage.HINGLISH, sampleResults),
    ).message;
  }

  if (scenario === 'no-data') {
    return whatsappPresentationService.formatNoData({
      language: MessageLanguage.HINGLISH,
      commodity: 'Gehu',
      location: 'Indore',
    });
  }

  if (scenario === 'old-data') {
    return whatsappPresentationService.formatSingleMandiResult({
      ...buildInput(MessageLanguage.ENGLISH),
      results: [{ ...sampleResults[0]!, arrivalDate: '20/07/2026' }],
    });
  }

  return whatsappPresentationService.formatSingleMandiResult(
    buildInput(MessageLanguage.HINGLISH),
  );
})();

console.info(message);
