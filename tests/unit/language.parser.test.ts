import { describe, expect, it } from 'vitest';
import { detectLanguage } from '../../src/parsers/language.parser.js';
import { normaliseText } from '../../src/normalisers/text.normaliser.js';
import { MessageLanguage } from '../../src/types/message.types.js';

describe('detectLanguage', () => {
  it('detects Hindi', () => {
    expect(detectLanguage(normaliseText('इंदौर मंडी में गेहूं का भाव'))).toBe(
      MessageLanguage.HINDI,
    );
  });

  it('detects Hinglish', () => {
    expect(detectLanguage(normaliseText('indore mandi me gehu ka bhav'))).toBe(
      MessageLanguage.HINGLISH,
    );
  });

  it('detects English', () => {
    expect(detectLanguage(normaliseText('wheat price in indore mandi'))).toBe(
      MessageLanguage.ENGLISH,
    );
  });

  it('scores mixed messages deterministically', () => {
    expect(detectLanguage(normaliseText('इंदौर mandi me wheat ka भाव'))).toBe(
      MessageLanguage.HINGLISH,
    );
  });
});
