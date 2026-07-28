import { describe, expect, it } from 'vitest';
import { formatClarificationResponse } from '../../src/formatters/clarification.formatter.js';
import { formatExternalServiceErrorResponse } from '../../src/formatters/error-response.formatter.js';
import { formatGuidanceResponse } from '../../src/formatters/guidance.formatter.js';
import {
  formatMultipleMandiPrices,
  formatNoDataResponse,
  formatSingleMandiPrice,
} from '../../src/formatters/mandi-price.formatter.js';
import type { MandiPrice } from '../../src/types/mandi.types.js';
import {
  MessageIntent,
  MessageLanguage,
  type ParsedMessage,
} from '../../src/types/message.types.js';

const parsedMessage = (
  language: MessageLanguage,
  overrides: Partial<ParsedMessage> = {},
): ParsedMessage => ({
  originalMessage: 'Indore mandi gehu bhav',
  normalisedMessage: 'indore mandi gehu bhav',
  intent: MessageIntent.MANDI_PRICE,
  language,
  commodity: 'Wheat',
  market: 'Indore',
  district: null,
  state: null,
  rawLocation: 'indore',
  locationRequiresMapping: false,
  missingFields: [],
  matchedTerms: {
    intent: 'bhav',
    commodity: 'gehu',
    location: 'indore',
  },
  confidence: 0.85,
  ...overrides,
});

const mandiPrice = (overrides: Partial<MandiPrice> = {}): MandiPrice => ({
  state: 'Madhya Pradesh',
  district: 'Indore',
  market: 'Indore',
  commodity: 'Wheat',
  variety: 'Lokwan',
  grade: null,
  arrivalDate: '28/07/2026',
  minimumPrice: 2350,
  maximumPrice: 2520,
  modalPrice: 2440,
  unit: 'INR_PER_QUINTAL',
  source: 'DATA_GOV_IN',
  ...overrides,
});

describe('conversation formatters', () => {
  it('formats Hindi single-result message', () => {
    const result = formatSingleMandiPrice(
      mandiPrice(),
      parsedMessage(MessageLanguage.HINDI),
    );

    expect(result.replyText).toContain('🌾 *गेहूं का मंडी भाव*');
    expect(result.replyText).toContain('मॉडल भाव: ₹2,440 प्रति क्विंटल');
    expect(result.replyText).toContain('स्रोत: data.gov.in');
  });

  it('formats Hinglish single-result message with variety', () => {
    const result = formatSingleMandiPrice(
      mandiPrice(),
      parsedMessage(MessageLanguage.HINGLISH),
    );

    expect(result.replyText).toContain('🌾 *Gehu ka Mandi Bhav*');
    expect(result.replyText).toContain('Variety: Lokwan');
  });

  it('formats English single-result message with grade', () => {
    const result = formatSingleMandiPrice(
      mandiPrice({ grade: 'FAQ', variety: null }),
      parsedMessage(MessageLanguage.ENGLISH),
    );

    expect(result.replyText).toContain('Grade: FAQ');
    expect(result.replyText).not.toContain('Variety:');
  });

  it('adds old data warning for older source date', () => {
    const result = formatSingleMandiPrice(
      mandiPrice({ arrivalDate: '27/07/2026' }),
      parsedMessage(MessageLanguage.ENGLISH),
    );

    expect(result.staleDataWarningAdded).toBe(true);
    expect(result.replyText).toContain('latest available data');
  });

  it('does not add old data warning for current source date', () => {
    const today = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(new Date());

    const result = formatSingleMandiPrice(
      mandiPrice({ arrivalDate: today }),
      parsedMessage(MessageLanguage.ENGLISH),
    );

    expect(result.staleDataWarningAdded).toBe(false);
  });

  it('formats missing individual prices with unavailable label', () => {
    const result = formatSingleMandiPrice(
      mandiPrice({ minimumPrice: Number.NaN }),
      parsedMessage(MessageLanguage.ENGLISH),
    );

    expect(result.replyText).toContain('Minimum: Unavailable per quintal');
  });

  it('formats multiple results and remaining count', () => {
    const result = formatMultipleMandiPrices(
      [
        mandiPrice(),
        mandiPrice({ market: 'Sanwer', variety: 'Mill Quality' }),
        mandiPrice({ market: 'Dewas' }),
        mandiPrice({ market: 'Ujjain' }),
        mandiPrice({ market: 'Bhopal' }),
        mandiPrice({ market: 'Pune' }),
      ],
      parsedMessage(MessageLanguage.ENGLISH),
      5,
    );

    expect(result.shownPrices).toHaveLength(5);
    expect(result.replyText).toContain('1. *Indore*');
    expect(result.replyText).toContain('1 more result available.');
  });

  it('shows date per record when dates differ', () => {
    const result = formatMultipleMandiPrices(
      [
        mandiPrice(),
        mandiPrice({ market: 'Sanwer', arrivalDate: '27/07/2026' }),
      ],
      parsedMessage(MessageLanguage.ENGLISH),
      3,
    );

    expect(result.replyText).toContain('Date: 28 Jul 2026');
    expect(result.replyText).toContain('Date: 27 Jul 2026');
  });

  it('formats Hindi no-data message', () => {
    expect(
      formatNoDataResponse(parsedMessage(MessageLanguage.HINDI)),
    ).toContain('इस खोज के लिए मंडी भाव उपलब्ध नहीं मिला।');
  });

  it('formats missing commodity/location/both', () => {
    expect(
      formatClarificationResponse(
        parsedMessage(MessageLanguage.ENGLISH, {
          missingFields: ['COMMODITY'],
        }),
      ),
    ).toContain('commodity name');
    expect(
      formatClarificationResponse(
        parsedMessage(MessageLanguage.HINGLISH, {
          missingFields: ['LOCATION'],
        }),
      ),
    ).toContain('mandi, city ya district');
    expect(
      formatClarificationResponse(
        parsedMessage(MessageLanguage.HINDI, {
          missingFields: ['COMMODITY', 'LOCATION'],
        }),
      ),
    ).toContain('फसल और मंडी');
  });

  it('formats guidance responses', () => {
    expect(
      formatGuidanceResponse(
        parsedMessage(MessageLanguage.ENGLISH, {
          intent: MessageIntent.HELP,
        }),
      ),
    ).toContain('*How to check mandi prices*');
    expect(
      formatGuidanceResponse(
        parsedMessage(MessageLanguage.HINGLISH, {
          intent: MessageIntent.GREETING,
        }),
      ),
    ).toContain('Namaste');
    expect(
      formatGuidanceResponse(
        parsedMessage(MessageLanguage.HINDI, {
          intent: MessageIntent.UNKNOWN,
        }),
      ),
    ).toContain('केवल मंडी भाव');
  });

  it('formats external service errors safely', () => {
    expect(
      formatExternalServiceErrorResponse(MessageLanguage.ENGLISH, 'TIMEOUT'),
    ).toContain('taking too long');
    expect(
      formatExternalServiceErrorResponse(
        MessageLanguage.HINGLISH,
        'UNAVAILABLE',
      ),
    ).toContain('available nahi hai');
    expect(
      formatExternalServiceErrorResponse(MessageLanguage.HINDI, 'GENERIC'),
    ).not.toContain('Axios');
  });
});
