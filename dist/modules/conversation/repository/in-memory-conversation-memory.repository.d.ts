import type { ConversationMemoryCreateInput, ConversationMemoryRepository } from '../interfaces/conversation-memory.repository.js';
import type { ConversationMemory, ConversationMemoryPatch } from '../types/conversation-memory.types.js';
export declare class InMemoryConversationMemoryRepository implements ConversationMemoryRepository {
    private readonly memoriesByConversationId;
    private readonly conversationIdByPhoneNumber;
    findActiveByPhoneNumber(phoneNumber: string): Promise<ConversationMemory | null>;
    findByConversationId(conversationId: string): Promise<ConversationMemory | null>;
    create(input: ConversationMemoryCreateInput): Promise<ConversationMemory>;
    update(conversationId: string, patch: ConversationMemoryPatch): Promise<ConversationMemory | null>;
    clear(conversationId: string): Promise<void>;
    clearByPhoneNumber(phoneNumber: string): Promise<void>;
    expireConversation(conversationId: string, now?: Date): Promise<void>;
    private pruneExpired;
}
export declare const inMemoryConversationMemoryRepository: InMemoryConversationMemoryRepository;
