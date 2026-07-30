import { createHash } from 'node:crypto';
import { env } from '../config/env.js';
import type { ConversationContext } from '../types/location.types.js';
import { MessageLanguage } from '../types/message.types.js';

const createEmptyContext = (): ConversationContext => {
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

export const createConversationContextKey = (sender: string): string =>
  createHash('sha256').update(sender).digest('hex');

export class ConversationContextStore {
  private readonly contexts = new Map<string, ConversationContext>();

  public get(key: string): ConversationContext | null {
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

  public upsert(
    key: string,
    updater: (context: ConversationContext) => ConversationContext,
  ): ConversationContext {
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

  public clear(key: string): void {
    this.contexts.delete(key);
  }

  public clearAll(): void {
    this.contexts.clear();
  }

  public size(): number {
    this.prune();
    return this.contexts.size;
  }

  private prune(): void {
    const now = Date.now();

    for (const [key, context] of this.contexts.entries()) {
      if (now > context.expiresAt) {
        this.contexts.delete(key);
      }
    }
  }

  private enforceMaxEntries(): void {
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
