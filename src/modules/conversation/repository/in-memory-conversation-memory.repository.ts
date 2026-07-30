import { randomUUID } from 'node:crypto';
import type {
  ConversationMemoryCreateInput,
  ConversationMemoryRepository,
} from '../interfaces/conversation-memory.repository.js';
import type {
  ConversationMemory,
  ConversationMemoryPatch,
} from '../types/conversation-memory.types.js';

const cloneMemory = (memory: ConversationMemory): ConversationMemory => ({
  ...memory,
  context: { ...memory.context },
  createdAt: new Date(memory.createdAt),
  updatedAt: new Date(memory.updatedAt),
  expiresAt: new Date(memory.expiresAt),
});

export class InMemoryConversationMemoryRepository implements ConversationMemoryRepository {
  private readonly memoriesByConversationId = new Map<
    string,
    ConversationMemory
  >();
  private readonly conversationIdByPhoneNumber = new Map<string, string>();

  public async findActiveByPhoneNumber(
    phoneNumber: string,
  ): Promise<ConversationMemory | null> {
    this.pruneExpired();
    const conversationId = this.conversationIdByPhoneNumber.get(phoneNumber);

    if (!conversationId) {
      return null;
    }

    return await this.findByConversationId(conversationId);
  }

  public findByConversationId(
    conversationId: string,
  ): Promise<ConversationMemory | null> {
    this.pruneExpired();
    const memory = this.memoriesByConversationId.get(conversationId);

    return Promise.resolve(memory ? cloneMemory(memory) : null);
  }

  public create(
    input: ConversationMemoryCreateInput,
  ): Promise<ConversationMemory> {
    const now = new Date();
    const memory: ConversationMemory = {
      ...input,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };

    this.memoriesByConversationId.set(memory.conversationId, memory);
    this.conversationIdByPhoneNumber.set(
      memory.phoneNumber,
      memory.conversationId,
    );

    return Promise.resolve(cloneMemory(memory));
  }

  public update(
    conversationId: string,
    patch: ConversationMemoryPatch,
  ): Promise<ConversationMemory | null> {
    const existing = this.memoriesByConversationId.get(conversationId);

    if (!existing) {
      return Promise.resolve(null);
    }

    const updated: ConversationMemory = {
      ...existing,
      ...patch,
      context: {
        ...existing.context,
        ...(patch.context ?? {}),
      },
      updatedAt: new Date(),
    };

    this.memoriesByConversationId.set(conversationId, updated);

    return Promise.resolve(cloneMemory(updated));
  }

  public clear(conversationId: string): Promise<void> {
    const existing = this.memoriesByConversationId.get(conversationId);

    if (existing) {
      this.conversationIdByPhoneNumber.delete(existing.phoneNumber);
    }

    this.memoriesByConversationId.delete(conversationId);

    return Promise.resolve();
  }

  public async clearByPhoneNumber(phoneNumber: string): Promise<void> {
    const conversationId = this.conversationIdByPhoneNumber.get(phoneNumber);

    if (conversationId) {
      await this.clear(conversationId);
    }
  }

  public async expireConversation(
    conversationId: string,
    now: Date = new Date(),
  ): Promise<void> {
    await this.update(conversationId, { expiresAt: now });
  }

  private pruneExpired(now: Date = new Date()): void {
    for (const [conversationId, memory] of this.memoriesByConversationId) {
      if (memory.expiresAt <= now) {
        this.memoriesByConversationId.delete(conversationId);
        this.conversationIdByPhoneNumber.delete(memory.phoneNumber);
      }
    }
  }
}

export const inMemoryConversationMemoryRepository =
  new InMemoryConversationMemoryRepository();
