import { describe, expect, it } from 'vitest';
import { MessageLanguage } from '../../src/types/message.types.js';
import {
  calculateFreshnessState,
  formatWhatsAppDate,
} from '../../src/modules/whatsapp-presentation/formatters/date.formatter.js';
import { formatWhatsAppPrice } from '../../src/modules/whatsapp-presentation/formatters/price.formatter.js';
import { whatsappPresentationService } from '../../src/modules/whatsapp-presentation/services/whatsapp-presentation.service.js';
import type {
  MandiReplyInput,
  NormalizedMandiReplyPrice,
} from '../../src/modules/whatsapp-presentation/types/whatsapp-presentation.types.js';

const price = (
  overrides: Partial<NormalizedMandiReplyPrice> = {},
): NormalizedMandiReplyPrice => ({
  commodity: 'Wheat',
  variety: 'Lokwan',
  market: 'Indore',
  district: 'Indore',
  state: 'Madhya Pradesh',
  price: {
    min: 2400,
    max: 2550,
    modal: 2480,
  },
  arrivalDate: '30/07/2026',
  grade: 'FAQ',
  ...overrides,
});

const input = (
  language: MandiReplyInput['language'],
  results = [price()],
): MandiReplyInput => ({
  language,
  commodity: language === MessageLanguage.HINDI ? 'गेहूं' : 'Wheat',
  queryLocation: 'Indore',
  results,
  totalCount: results.length,
  source: 'data.gov.in',
  requestedMarket: 'Indore',
  requestedDistrict: 'Indore',
  requestedState: 'Madhya Pradesh',
});

describe('WhatsAppPresentationService', () => {
  it('formats Indian currency without NaN output', () => {
    expect(formatWhatsAppPrice(2480)).toBe('₹2,480');
    expect(formatWhatsAppPrice(12500)).toBe('₹12,500');
    expect(formatWhatsAppPrice(2480.5)).toBe('₹2,480.50');
    expect(formatWhatsAppPrice(0)).toBe('₹0');
    expect(formatWhatsAppPrice(Number.NaN)).toBeNull();
  });

  it('formats localized dates and freshness safely', () => {
    expect(formatWhatsAppDate('30/07/2026', MessageLanguage.HINDI)).toBe(
      '30 जुलाई 2026',
    );
    expect(formatWhatsAppDate('2026-07-30', MessageLanguage.ENGLISH)).toBe(
      '30 Jul 2026',
    );
    expect(
      formatWhatsAppDate('2026-07-30T10:30:00.000Z', MessageLanguage.HINGLISH),
    ).toBe('30 Jul 2026');
    expect(formatWhatsAppDate('bad-date', MessageLanguage.ENGLISH)).toBe(
      'bad-date',
    );
    expect(
      calculateFreshnessState('30/07/2026', new Date('2026-07-31T06:00:00Z')),
    ).toBe('RECENT');
    expect(
      calculateFreshnessState('20/07/2026', new Date('2026-07-31T06:00:00Z')),
    ).toBe('OLD');
  });

  it('formats a Hindi single result with modal price and source date', () => {
    const message = whatsappPresentationService.formatSingleMandiResult(
      input(MessageLanguage.HINDI),
    );

    expect(message).toContain('🌾 *गेहूं का मंडी भाव*');
    expect(message).toContain('💰 *मुख्य भाव*');
    expect(message).toContain('₹2,480 / प्रति क्विंटल');
    expect(message).toContain('📊 *भाव सीमा*');
    expect(message).toContain('30 जुलाई 2026');
    expect(message).toContain('Government of India');
    expect(message).not.toContain('undefined');
    expect(message).not.toContain('null');
  });

  it('formats an English single result without duplicate location text', () => {
    const message = whatsappPresentationService.formatSingleMandiResult(
      input(MessageLanguage.ENGLISH),
    );

    expect(message).toContain('📍 *Indore Market*');
    expect(message).toContain('Indore, Madhya Pradesh');
    expect(message).not.toContain('Indore, Indore, Madhya Pradesh');
  });

  it('collapses equal min, max, and modal prices', () => {
    const message = whatsappPresentationService.formatSingleMandiResult(
      input(MessageLanguage.HINGLISH, [
        price({ price: { min: 2480, max: 2480, modal: 2480 } }),
      ]),
    );

    expect(message).toContain('💰 *Price*');
    expect(message).not.toContain('Price Range');
  });

  it('formats multiple results with max result count and remaining count', () => {
    const message = whatsappPresentationService.formatMultipleMandiResults(
      input(MessageLanguage.HINGLISH, [
        price(),
        price({ market: 'Sanwer' }),
        price({ market: 'Dewas', district: 'Dewas' }),
        price({ market: 'Ujjain', district: 'Ujjain' }),
      ]),
    ).message;

    expect(message).toContain('*1. Indore Mandi*');
    expect(message).toContain('*3. Dewas Mandi*');
    expect(message).not.toContain('*4. Ujjain Mandi*');
    expect(message).toContain('1 aur records available hain.');
  });

  it('formats no-data and clarification messages', () => {
    expect(
      whatsappPresentationService.formatNoData({
        language: MessageLanguage.ENGLISH,
        commodity: 'Wheat',
        location: 'Indore',
      }),
    ).toContain('No mandi-price record');
    expect(
      whatsappPresentationService.formatMissingCommodity(
        MessageLanguage.HINGLISH,
      ),
    ).toContain('Kis fasal');
    expect(
      whatsappPresentationService.formatMissingLocation(
        MessageLanguage.ENGLISH,
      ),
    ).toContain('Which market');
  });

  it('formats friendly service errors', () => {
    expect(
      whatsappPresentationService.formatServiceUnavailable(
        MessageLanguage.HINDI,
      ),
    ).toContain('मंडी भाव सेवा');
  });
});
