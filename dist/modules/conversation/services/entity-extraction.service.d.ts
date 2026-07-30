import type { ExtractedConversationEntities } from '../types/conversation-memory.types.js';
export declare class EntityExtractionService {
    extract(message: string): ExtractedConversationEntities;
}
