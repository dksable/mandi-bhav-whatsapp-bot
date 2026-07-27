import { describe, expect, it } from 'vitest';
import { sanitizeUrlForLogging } from '../../src/utils/safe-url.js';

describe('sanitizeUrlForLogging', () => {
  it('redacts webhook verify token from logged URLs', () => {
    expect(
      sanitizeUrlForLogging(
        '/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=secret&hub.challenge=123',
      ),
    ).toBe(
      '/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=%5BREDACTED%5D&hub.challenge=123',
    );
  });

  it('redacts access token and api key query values', () => {
    expect(sanitizeUrlForLogging('/x?access_token=a&api-key=b')).toBe(
      '/x?access_token=%5BREDACTED%5D&api-key=%5BREDACTED%5D',
    );
  });
});
