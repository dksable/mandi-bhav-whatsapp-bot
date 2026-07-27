import { describe, expect, it } from 'vitest';
import { parseMessage } from '../../src/parsers/message.parser.js';
import {
  MessageIntent,
  MessageLanguage,
} from '../../src/types/message.types.js';

describe('parseMessage', () => {
  it('detects missing location', () => {
    const result = parseMessage('Gehu ka bhav');

    expect(result.commodity).toBe('Wheat');
    expect(result.missingFields).toEqual(['LOCATION']);
  });

  it('detects missing commodity', () => {
    const result = parseMessage('Indore mandi ka bhav');

    expect(result.market).toBe('Indore');
    expect(result.missingFields).toEqual(['COMMODITY']);
  });

  it('detects both missing fields', () => {
    const result = parseMessage('Aaj ka bhav');

    expect(result.missingFields).toEqual(['COMMODITY', 'LOCATION']);
  });

  it('parses complete Hinglish query', () => {
    const result = parseMessage('Indore mandi me gehu ka bhav');

    expect(result.intent).toBe(MessageIntent.MANDI_PRICE);
    expect(result.language).toBe(MessageLanguage.HINGLISH);
    expect(result.commodity).toBe('Wheat');
    expect(result.market).toBe('Indore');
    expect(result.missingFields).toEqual([]);
    expect(result.confidence).toBeGreaterThan(0.8);
  });
});
