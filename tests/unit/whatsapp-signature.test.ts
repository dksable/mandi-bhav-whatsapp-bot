import { describe, expect, it } from 'vitest';
import {
  createWhatsAppSignature,
  timingSafeEqualStrings,
  verifyWhatsAppSignature,
} from '../../src/security/whatsapp-signature.js';

describe('whatsapp signature security', () => {
  const rawBody = Buffer.from(
    JSON.stringify({ object: 'whatsapp_business_account' }),
  );
  const appSecret = 'test-app-secret';

  it('passes correct signature', () => {
    const signature = createWhatsAppSignature(rawBody, appSecret);

    expect(verifyWhatsAppSignature(rawBody, signature, appSecret)).toBe(true);
  });

  it('fails incorrect signature', () => {
    expect(
      verifyWhatsAppSignature(rawBody, 'sha256=bad-signature', appSecret),
    ).toBe(false);
  });

  it('fails missing signature', () => {
    expect(verifyWhatsAppSignature(rawBody, undefined, appSecret)).toBe(false);
  });

  it('handles unequal buffer lengths safely', () => {
    expect(timingSafeEqualStrings('short', 'much-longer')).toBe(false);
  });
});
