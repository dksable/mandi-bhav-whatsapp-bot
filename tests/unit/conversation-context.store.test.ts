import { describe, expect, it } from 'vitest';
import {
  ConversationContextStore,
  createConversationContextKey,
} from '../../src/services/conversation-context.store.js';
import {
  MessageIntent,
  MessageLanguage,
} from '../../src/types/message.types.js';

describe('ConversationContextStore', () => {
  it('creates a stable hashed key without exposing the sender', () => {
    const key = createConversationContextKey('919876543210');

    expect(key).toHaveLength(64);
    expect(key).not.toContain('919876543210');
    expect(key).toBe(createConversationContextKey('919876543210'));
  });

  it('stores short-lived structured context', () => {
    const store = new ConversationContextStore();
    const key = createConversationContextKey('919876543210');

    store.upsert(key, (context) => ({
      ...context,
      expectedField: 'LOCATION',
      commodity: 'Wheat',
      lastIntent: MessageIntent.MANDI_PRICE,
      language: MessageLanguage.HINGLISH,
    }));

    expect(store.get(key)).toMatchObject({
      expectedField: 'LOCATION',
      commodity: 'Wheat',
      lastIntent: MessageIntent.MANDI_PRICE,
      language: MessageLanguage.HINGLISH,
    });
  });

  it('clears stored context', () => {
    const store = new ConversationContextStore();
    const key = createConversationContextKey('919876543210');

    store.upsert(key, (context) => ({
      ...context,
      commodity: 'Onion',
    }));
    store.clear(key);

    expect(store.get(key)).toBeNull();
  });
});
