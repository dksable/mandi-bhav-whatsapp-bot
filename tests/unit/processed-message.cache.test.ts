import { describe, expect, it } from 'vitest';
import {
  clearProcessedMessageCache,
  markMessageAsProcessing,
} from '../../src/cache/processed-message.cache.js';

describe('processed message cache', () => {
  it('allows first message and rejects duplicate', () => {
    clearProcessedMessageCache();

    expect(markMessageAsProcessing('wamid.cache-1')).toBe(true);
    expect(markMessageAsProcessing('wamid.cache-1')).toBe(false);
  });
});
