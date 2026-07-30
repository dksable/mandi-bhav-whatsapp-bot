import type { MissingField } from '../../../types/message.types.js';
import type { ConversationMemory, ExtractedConversationEntities, ResolvedConversationRequest } from '../types/conversation-memory.types.js';
export declare class ConversationContextResolverService {
    mergeContext(memory: ConversationMemory, entities: ExtractedConversationEntities): ResolvedConversationRequest;
    resolveMissingEntities(resolved: ResolvedConversationRequest): MissingField[];
    private toCompletedText;
}
