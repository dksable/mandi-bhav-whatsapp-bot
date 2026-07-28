import { env } from '../config/env.js';
import { MemoryCache } from './memoryCache.js';
const processedMessageCache = new MemoryCache(env.whatsapp.dedupTtlSeconds * 1000, env.whatsapp.dedupMaxEntries);
export const markMessageAsProcessing = (messageId) => {
    if (processedMessageCache.get(messageId)) {
        return false;
    }
    processedMessageCache.set(messageId, true);
    return true;
};
export const clearProcessedMessageCache = () => {
    processedMessageCache.clear();
};
//# sourceMappingURL=processed-message.cache.js.map