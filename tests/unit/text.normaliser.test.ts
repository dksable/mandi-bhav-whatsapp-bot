import { describe, expect, it } from 'vitest';
import { normaliseText } from '../../src/normalisers/text.normaliser.js';

describe('normaliseText', () => {
  it('cleans uppercase Hinglish punctuation', () => {
    expect(normaliseText('GEHU KA BHAV!!!')).toBe('gehu ka bhav');
  });

  it('preserves Hindi Unicode while cleaning spacing', () => {
    expect(normaliseText('  गेहूं   का भाव??')).toBe('गेहूं का भाव');
  });

  it('normalises repeated spaces in English text', () => {
    expect(normaliseText('Wheat     price in Indore')).toBe(
      'wheat price in indore',
    );
  });
});
