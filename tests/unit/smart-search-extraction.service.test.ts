import { describe, expect, it } from 'vitest';
import { smartSearchExtractionService } from '../../src/modules/smart-search/services/smart-search-extraction.service.js';

describe('SmartSearchExtractionService', () => {
  it('extracts commodity and market from a full message', () => {
    const result = smartSearchExtractionService.extract(
      'Indoor mandi me onian ka bhav',
    );

    expect(result.commodity?.entity.canonicalName).toBe('Onion');
    expect(result.market?.entity.canonicalName).toBe('Indore');
  });

  it('extracts commodity and district', () => {
    const result = smartSearchExtractionService.extract(
      'Nashik me pyaaz ka rate',
    );

    expect(result.commodity?.entity.canonicalName).toBe('Onion');
    expect(result.district?.entity.canonicalName).toBe('Nashik');
  });

  it('extracts commodity and state', () => {
    const result = smartSearchExtractionService.extract(
      'MP me soyabean ka bhav',
    );

    expect(result.commodity?.entity.canonicalName).toBe('Soybean');
    expect(result.state?.entity.canonicalName).toBe('Madhya Pradesh');
  });

  it('uses longest match first for multi-word commodity', () => {
    const result = smartSearchExtractionService.extract('Green chilli price');

    expect(result.commodity?.entity.canonicalName).toBe('Green Chilli');
  });

  it('surfaces commodity ambiguity', () => {
    const result = smartSearchExtractionService.extract('Chana ka bhav');

    expect(result.ambiguities[0]?.entityType).toBe('COMMODITY');
  });
});
