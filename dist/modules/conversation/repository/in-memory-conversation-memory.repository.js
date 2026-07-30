import { randomUUID } from 'node:crypto';
const cloneMemory = (memory) => ({
    ...memory,
    context: { ...memory.context },
    createdAt: new Date(memory.createdAt),
    updatedAt: new Date(memory.updatedAt),
    expiresAt: new Date(memory.expiresAt),
});
export class InMemoryConversationMemoryRepository {
    memoriesByConversationId = new Map();
    conversationIdByPhoneNumber = new Map();
    async findActiveByPhoneNumber(phoneNumber) {
        this.pruneExpired();
        const conversationId = this.conversationIdByPhoneNumber.get(phoneNumber);
        if (!conversationId) {
            return null;
        }
        return await this.findByConversationId(conversationId);
    }
    findByConversationId(conversationId) {
        this.pruneExpired();
        const memory = this.memoriesByConversationId.get(conversationId);
        return Promise.resolve(memory ? cloneMemory(memory) : null);
    }
    create(input) {
        const now = new Date();
        const memory = {
            ...input,
            id: randomUUID(),
            createdAt: now,
            updatedAt: now,
        };
        this.memoriesByConversationId.set(memory.conversationId, memory);
        this.conversationIdByPhoneNumber.set(memory.phoneNumber, memory.conversationId);
        return Promise.resolve(cloneMemory(memory));
    }
    update(conversationId, patch) {
        const existing = this.memoriesByConversationId.get(conversationId);
        if (!existing) {
            return Promise.resolve(null);
        }
        const updated = {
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
    clear(conversationId) {
        const existing = this.memoriesByConversationId.get(conversationId);
        if (existing) {
            this.conversationIdByPhoneNumber.delete(existing.phoneNumber);
        }
        this.memoriesByConversationId.delete(conversationId);
        return Promise.resolve();
    }
    async clearByPhoneNumber(phoneNumber) {
        const conversationId = this.conversationIdByPhoneNumber.get(phoneNumber);
        if (conversationId) {
            await this.clear(conversationId);
        }
    }
    async expireConversation(conversationId, now = new Date()) {
        await this.update(conversationId, { expiresAt: now });
    }
    pruneExpired(now = new Date()) {
        for (const [conversationId, memory] of this.memoriesByConversationId) {
            if (memory.expiresAt <= now) {
                this.memoriesByConversationId.delete(conversationId);
                this.conversationIdByPhoneNumber.delete(memory.phoneNumber);
            }
        }
    }
}
export const inMemoryConversationMemoryRepository = new InMemoryConversationMemoryRepository();
//# sourceMappingURL=in-memory-conversation-memory.repository.js.map