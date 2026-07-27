import { describe, expect, it } from 'vitest';
import { detectIntent } from '../../src/parsers/intent.parser.js';
import { normaliseText } from '../../src/normalisers/text.normaliser.js';
import { MessageIntent } from '../../src/types/message.types.js';

describe('detectIntent', () => {
  it('detects mandi-price request', () => {
    expect(detectIntent(normaliseText('gehu ka bhav')).intent).toBe(
      MessageIntent.MANDI_PRICE,
    );
  });

  it('detects greeting', () => {
    expect(detectIntent(normaliseText('Namaste')).intent).toBe(
      MessageIntent.GREETING,
    );
  });

  it('detects help', () => {
    expect(detectIntent(normaliseText('madad')).intent).toBe(
      MessageIntent.HELP,
    );
  });

  it('detects unknown weather request', () => {
    expect(detectIntent(normaliseText('Kal barish hogi kya')).intent).toBe(
      MessageIntent.UNKNOWN,
    );
  });

  it('prefers mandi query over greeting', () => {
    expect(detectIntent(normaliseText('hello gehu ka bhav batao')).intent).toBe(
      MessageIntent.MANDI_PRICE,
    );
  });

  it('detects English rate query', () => {
    expect(detectIntent(normaliseText('what is wheat rate')).intent).toBe(
      MessageIntent.MANDI_PRICE,
    );
  });

  it('detects Hindi rate query', () => {
    expect(detectIntent(normaliseText('गेहूं का रेट')).intent).toBe(
      MessageIntent.MANDI_PRICE,
    );
  });
});
