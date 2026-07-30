import type { MissingField } from '../../../types/message.types.js';
import type { ConversationLanguageCode } from '../types/conversation-memory.types.js';

const PROMPTS: Record<
  MissingField,
  Record<ConversationLanguageCode, string>
> = {
  COMMODITY: {
    HINDI: 'Kaunsi fasal ka bhav jana chahte hain?',
    HINGLISH: 'Kaunsi fasal ka bhav jana chahte hain?',
    ENGLISH: 'Which crop price would you like to check?',
    UNKNOWN: 'Kaunsi fasal?',
  },
  LOCATION: {
    HINDI: 'Kis mandi, district ya state ka bhav dekhna hai?',
    HINGLISH: 'Kis mandi, district ya state ka bhav dekhna hai?',
    ENGLISH: 'Which mandi, district, or state should I check?',
    UNKNOWN: 'Kaunsi mandi?',
  },
};

export const followUpPromptFor = (
  missingField: MissingField,
  language: ConversationLanguageCode,
): string => PROMPTS[missingField][language] ?? PROMPTS[missingField].HINGLISH;
