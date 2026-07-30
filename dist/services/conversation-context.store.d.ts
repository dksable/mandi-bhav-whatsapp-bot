import type { ConversationContext } from '../types/location.types.js';
export declare const createConversationContextKey: (sender: string) => string;
export declare class ConversationContextStore {
    private readonly contexts;
    get(key: string): ConversationContext | null;
    upsert(key: string, updater: (context: ConversationContext) => ConversationContext): ConversationContext;
    clear(key: string): void;
    clearAll(): void;
    size(): number;
    private prune;
    private enforceMaxEntries;
}
export declare const conversationContextStore: ConversationContextStore;
