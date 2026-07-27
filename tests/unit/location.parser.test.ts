import { describe, expect, it } from 'vitest';
import { detectLocation } from '../../src/parsers/location.parser.js';
import { normaliseText } from '../../src/normalisers/text.normaliser.js';

const detect = (text: string) => detectLocation(normaliseText(text));

describe('detectLocation', () => {
  it('extracts Indore mandi', () => {
    expect(detect('Indore mandi').market).toBe('Indore');
  });

  it('extracts English in-location pattern', () => {
    expect(detect('wheat price in Indore mandi').market).toBe('Indore');
  });

  it('extracts Hinglish me-location pattern', () => {
    expect(detect('indore me gehu ka bhav').market).toBe('Indore');
  });

  it('maps Hindi Indore alias', () => {
    expect(detect('इंदौर में गेहूं का भाव').market).toBe('Indore');
  });

  it('extracts Lasalgaon market', () => {
    expect(detect('Lasalgaon market onion price').market).toBe('Lasalgaon');
  });

  it('maps Jaipur Hindi alias', () => {
    expect(detect('जयपुर मंडी सरसों भाव').market).toBe('Jaipur');
  });

  it('preserves unknown Hindi location and marks mapping requirement', () => {
    const result = detect('सीहोर मंडी गेहूं भाव');

    expect(result.market).toBe('सीहोर');
    expect(result.requiresMapping).toBe(true);
  });

  it('returns null when no location exists', () => {
    expect(detect('gehu ka bhav').market).toBeNull();
  });
});
