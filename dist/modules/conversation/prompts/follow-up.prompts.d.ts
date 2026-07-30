import type { MissingField } from '../../../types/message.types.js';
import type { ConversationLanguageCode } from '../types/conversation-memory.types.js';
export declare const followUpPromptFor: (missingField: MissingField, language: ConversationLanguageCode) => string;
