import { env } from '../config/env.js';
import { MemoryCache } from './memoryCache.js';

const processedMessageCache = new MemoryCache<boolean>(
  env.whatsapp.dedupTtlSeconds * 1000,
  env.whatsapp.dedupMaxEntries,
);

export const markMessageAsProcessing = (messageId: string): boolean => {
  if (processedMessageCache.get(messageId)) {
    return false;
  }

  processedMessageCache.set(messageId, true);
  return true;
};

export const clearProcessedMessageCache = (): void => {
  processedMessageCache.clear();
};
