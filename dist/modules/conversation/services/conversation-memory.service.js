import { createHash, randomUUID } from 'node:crypto';
import { env } from '../../../config/env.js';
import { logger } from '../../../utils/logger.js';
import { maskPhoneNumber } from '../../../utils/phone-number-mask.js';
import { CONVERSATION_LOG_EVENTS, CONVERSATION_MEMORY_TTL_MS, } from '../constants/conversation.constants.js';
import { inMemoryConversationMemoryRepository } from '../repository/in-memory-conversation-memory.repository.js';
import { followUpPromptFor } from '../prompts/follow-up.prompts.js';
import { ConversationContextResolverService } from './conversation-context-resolver.service.js';
import { EntityExtractionService } from './entity-extraction.service.js';
const ttlMs = () => env.conversationContext.ttlSeconds > 0
    ? env.conversationContext.ttlSeconds * 1000
    : CONVERSATION_MEMORY_TTL_MS;
export const createConversationId = (phoneNumber) => createHash('sha256').update(`${phoneNumber}:${randomUUID()}`).digest('hex');
export class ConversationMemoryService {
    repository;
    entityExtractionService;
    contextResolverService;
    constructor(repository = inMemoryConversationMemoryRepository, entityExtractionService = new EntityExtractionService(), contextResolverService = new ConversationContextResolverService()) {
        this.repository = repository;
        this.entityExtractionService = entityExtractionService;
        this.contextResolverService = contextResolverService;
    }
    async getConversation(phoneNumber) {
        return await this.repository.findActiveByPhoneNumber(phoneNumber);
    }
    async createConversation(phoneNumber, input = {}) {
        const now = new Date();
        const memory = await this.repository.create({
            phoneNumber,
            conversationId: input.conversationId ?? createConversationId(phoneNumber),
            language: input.language ?? 'UNKNOWN',
            currentIntent: input.currentIntent ?? null,
            lastIntent: input.lastIntent ?? null,
            crop: input.crop ?? null,
            mandi: input.mandi ?? null,
            district: input.district ?? null,
            state: input.state ?? null,
            context: input.context ?? {},
            lastQuestion: input.lastQuestion ?? null,
            lastResponse: input.lastResponse ?? null,
            expiresAt: input.expiresAt ?? new Date(now.getTime() + ttlMs()),
        });
        logger.info(CONVERSATION_LOG_EVENTS.memoryCreated, {
            conversationId: memory.conversationId,
            phone: maskPhoneNumber(phoneNumber),
            intent: memory.currentIntent,
        });
        return memory;
    }
    async updateConversation(conversationId, patch) {
        const updated = await this.repository.update(conversationId, {
            ...patch,
            expiresAt: patch.expiresAt ?? new Date(Date.now() + ttlMs()),
        });
        if (updated) {
            logger.info(CONVERSATION_LOG_EVENTS.memoryUpdated, {
                conversationId: updated.conversationId,
                phone: maskPhoneNumber(updated.phoneNumber),
                intent: updated.lastIntent,
                resolvedIntent: updated.currentIntent,
            });
        }
        return updated;
    }
    async clearConversation(phoneNumber) {
        const memory = await this.getConversation(phoneNumber);
        await this.repository.clearByPhoneNumber(phoneNumber);
        logger.info(CONVERSATION_LOG_EVENTS.memoryCleared, {
            conversationId: memory?.conversationId ?? null,
            phone: maskPhoneNumber(phoneNumber),
        });
    }
    mergeContext(memory, entities) {
        return this.contextResolverService.mergeContext(memory, entities);
    }
    resolveMissingEntities(resolved) {
        return this.contextResolverService.resolveMissingEntities(resolved);
    }
    async expireConversation(conversationId) {
        await this.repository.expireConversation(conversationId);
    }
    followUpFor(resolved) {
        const firstMissing = resolved.missingFields[0];
        return firstMissing
            ? followUpPromptFor(firstMissing, resolved.entities.language)
            : null;
    }
    async processMessage(input) {
        const startedAt = Date.now();
        const existing = (await this.getConversation(input.phoneNumber)) ??
            (await this.createConversation(input.phoneNumber));
        const entities = this.entityExtractionService.extract(input.message);
        const resolved = this.mergeContext(existing, entities);
        await this.updateConversation(existing.conversationId, {
            language: entities.language,
            lastIntent: existing.currentIntent,
            currentIntent: resolved.resolvedIntent,
            crop: resolved.crop,
            mandi: resolved.mandi,
            district: resolved.district,
            state: resolved.state,
            context: {
                governmentScheme: entities.governmentScheme ??
                    existing.context.governmentScheme ??
                    null,
                weatherQuery: entities.weather ?? existing.context.weatherQuery ?? null,
                disease: entities.disease ?? existing.context.disease ?? null,
                pesticide: entities.pesticide ?? existing.context.pesticide ?? null,
                fertilizer: entities.fertilizer ?? existing.context.fertilizer ?? null,
            },
            lastQuestion: input.message,
            lastResponse: input.responseText ?? existing.lastResponse,
        });
        logger.info(CONVERSATION_LOG_EVENTS.contextResolved, {
            requestId: input.requestId,
            conversationId: existing.conversationId,
            phone: maskPhoneNumber(input.phoneNumber),
            intent: entities.intent,
            resolvedIntent: resolved.resolvedIntent,
            memoryUsed: resolved.memoryUsed,
            processingTime: Date.now() - startedAt,
            confidence: resolved.confidence,
        });
        return resolved;
    }
}
export const conversationMemoryService = new ConversationMemoryService();
//# sourceMappingURL=conversation-memory.service.js.map