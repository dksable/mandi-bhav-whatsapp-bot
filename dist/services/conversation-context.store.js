import { createHash } from 'node:crypto';
import { env } from '../config/env.js';
import { MessageLanguage } from '../types/message.types.js';
const createEmptyContext = () => {
    const now = Date.now();
    return {
        expectedField: null,
        commodity: null,
        market: null,
        district: null,
        state: null,
        preferredLocation: null,
        ambiguityCandidates: [],
        lastIntent: null,
        language: MessageLanguage.UNKNOWN,
        updatedAt: now,
        expiresAt: now + env.conversationContext.ttlSeconds * 1000,
    };
};
export const createConversationContextKey = (sender) => createHash('sha256').update(sender).digest('hex');
export class ConversationContextStore {
    contexts = new Map();
    get(key) {
        if (!env.conversationContext.enabled) {
            return null;
        }
        const context = this.contexts.get(key);
        if (!context) {
            return null;
        }
        if (Date.now() > context.expiresAt) {
            this.contexts.delete(key);
            return null;
        }
        return context;
    }
    upsert(key, updater) {
        this.prune();
        const current = this.get(key) ?? createEmptyContext();
        const now = Date.now();
        const updated = updater({
            ...current,
            updatedAt: now,
            expiresAt: now + env.conversationContext.ttlSeconds * 1000,
        });
        this.contexts.set(key, updated);
        this.enforceMaxEntries();
        return updated;
    }
    clear(key) {
        this.contexts.delete(key);
    }
    clearAll() {
        this.contexts.clear();
    }
    size() {
        this.prune();
        return this.contexts.size;
    }
    prune() {
        const now = Date.now();
        for (const [key, context] of this.contexts.entries()) {
            if (now > context.expiresAt) {
                this.contexts.delete(key);
            }
        }
    }
    enforceMaxEntries() {
        while (this.contexts.size > env.conversationContext.maxEntries) {
            const oldestKey = this.contexts.keys().next().value;
            if (oldestKey === undefined) {
                return;
            }
            this.contexts.delete(oldestKey);
        }
    }
}
export const conversationContextStore = new ConversationContextStore();
//# sourceMappingURL=conversation-context.store.js.map