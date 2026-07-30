import { describe, expect, it } from 'vitest';
import { EntityExtractionService } from '../../src/modules/conversation/services/entity-extraction.service.js';

describe('EntityExtractionService', () => {
  const service = new EntityExtractionService();

  it.each([
    ['Kal ka mausam', 'WEATHER'],
    ['PM Kisan Yojana details', 'GOVERNMENT_SCHEME'],
    ['Gehu me rog hai', 'CROP_DISEASE'],
    ['Soybean pesticide batao', 'PESTICIDE'],
    ['Gehu ke liye khaad', 'FERTILIZER'],
    ['set my location Indore', 'SET_LOCATION'],
    ['clear my location', 'CLEAR_LOCATION'],
    ['random baat', 'UNKNOWN'],
  ])('extracts %s as %s', (message, intent) => {
    expect(service.extract(message).intent).toBe(intent);
  });

  it('extracts mandi crop entities through the existing parser', () => {
    const result = service.extract('Indore mandi me gehu ka bhav');

    expect(result).toMatchObject({
      intent: 'MANDI_PRICE',
      crop: 'Wheat',
      mandi: 'Indore',
      language: 'HINGLISH',
    });
    expect(result.confidence).toBeGreaterThan(0);
  });
});
