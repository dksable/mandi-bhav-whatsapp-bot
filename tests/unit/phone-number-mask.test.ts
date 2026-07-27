import { describe, expect, it } from 'vitest';
import { maskPhoneNumber } from '../../src/utils/phone-number-mask.js';

describe('maskPhoneNumber', () => {
  it('masks phone numbers while preserving prefix and suffix', () => {
    expect(maskPhoneNumber('919876543210')).toBe('91******3210');
  });

  it('masks short values fully', () => {
    expect(maskPhoneNumber('12345')).toBe('*****');
  });
});
