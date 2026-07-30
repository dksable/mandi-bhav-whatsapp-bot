import type { ConversationMemoryRepository } from '../interfaces/conversation-memory.repository.js';
import type { ConversationMemory, ConversationMemoryPatch, ExtractedConversationEntities, ResolvedConversationRequest } from '../types/conversation-memory.types.js';
import { ConversationContextResolverService } from './conversation-context-resolver.service.js';
import { EntityExtractionService } from './entity-extraction.service.js';
type ProcessInput = {
    phoneNumber: string;
    message: string;
    responseText?: string | null;
    requestId?: string | undefined;
};
export declare const createConversationId: (phoneNumber: string) => string;
export declare class ConversationMemoryService {
    private readonly repository;
    private readonly entityExtractionService;
    private readonly contextResolverService;
    constructor(repository?: ConversationMemoryRepository, entityExtractionService?: EntityExtractionService, contextResolverService?: ConversationContextResolverService);
    getConversation(phoneNumber: string): Promise<ConversationMemory | null>;
    createConversation(phoneNumber: string, input?: Partial<ConversationMemory>): Promise<ConversationMemory>;
    updateConversation(conversationId: string, patch: ConversationMemoryPatch): Promise<ConversationMemory | null>;
    clearConversation(phoneNumber: string): Promise<void>;
    mergeContext(memory: ConversationMemory, entities: ExtractedConversationEntities): ResolvedConversationRequest;
    resolveMissingEntities(resolved: ResolvedConversationRequest): ReturnType<ConversationContextResolverService['resolveMissingEntities']>;
    expireConversation(conversationId: string): Promise<void>;
    followUpFor(resolved: ResolvedConversationRequest): string | null;
    processMessage(input: ProcessInput): Promise<ResolvedConversationRequest>;
}
export declare const conversationMemoryService: ConversationMemoryService;
export {};
