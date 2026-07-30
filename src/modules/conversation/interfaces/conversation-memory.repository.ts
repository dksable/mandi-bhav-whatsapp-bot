import type {
  ConversationMemory,
  ConversationMemoryPatch,
} from '../types/conversation-memory.types.js';

export type ConversationMemoryCreateInput = Omit<
  ConversationMemory,
  'id' | 'createdAt' | 'updatedAt'
>;

export interface ConversationMemoryRepository {
  findActiveByPhoneNumber(
    phoneNumber: string,
  ): Promise<ConversationMemory | null>;
  findByConversationId(
    conversationId: string,
  ): Promise<ConversationMemory | null>;
  create(input: ConversationMemoryCreateInput): Promise<ConversationMemory>;
  update(
    conversationId: string,
    patch: ConversationMemoryPatch,
  ): Promise<ConversationMemory | null>;
  clear(conversationId: string): Promise<void>;
  clearByPhoneNumber(phoneNumber: string): Promise<void>;
  expireConversation(conversationId: string, now?: Date): Promise<void>;
}
