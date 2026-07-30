import type { MissingField } from '../../../types/message.types.js';

export type ConversationDomainIntent =
  | 'MANDI_PRICE'
  | 'WEATHER'
  | 'GOVERNMENT_SCHEME'
  | 'CROP_DISEASE'
  | 'PESTICIDE'
  | 'FERTILIZER'
  | 'GREETING'
  | 'HELP'
  | 'UNKNOWN'
  | 'SET_LOCATION'
  | 'CLEAR_LOCATION';

export type ConversationLanguageCode =
  'HINDI' | 'HINGLISH' | 'ENGLISH' | 'UNKNOWN';

export type ExtractedConversationEntities = {
  crop: string | null;
  mandi: string | null;
  district: string | null;
  state: string | null;
  governmentScheme: string | null;
  weather: string | null;
  disease: string | null;
  pesticide: string | null;
  fertilizer: string | null;
  intent: ConversationDomainIntent;
  language: ConversationLanguageCode;
  confidence: number;
};

export type ConversationContextMap = {
  governmentScheme?: string | null;
  weatherQuery?: string | null;
  disease?: string | null;
  pesticide?: string | null;
  fertilizer?: string | null;
  preferredLocationSource?: string | null;
};

export type ConversationMemory = {
  id: string;
  phoneNumber: string;
  conversationId: string;
  language: ConversationLanguageCode;
  currentIntent: ConversationDomainIntent | null;
  lastIntent: ConversationDomainIntent | null;
  crop: string | null;
  mandi: string | null;
  district: string | null;
  state: string | null;
  context: ConversationContextMap;
  lastQuestion: string | null;
  lastResponse: string | null;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
};

export type ResolvedConversationRequest = {
  memory: ConversationMemory;
  entities: ExtractedConversationEntities;
  resolvedIntent: ConversationDomainIntent;
  crop: string | null;
  mandi: string | null;
  district: string | null;
  state: string | null;
  missingFields: MissingField[];
  memoryUsed: boolean;
  completedText: string;
  confidence: number;
};

export type ConversationMemoryPatch = Partial<
  Pick<
    ConversationMemory,
    | 'language'
    | 'currentIntent'
    | 'lastIntent'
    | 'crop'
    | 'mandi'
    | 'district'
    | 'state'
    | 'context'
    | 'lastQuestion'
    | 'lastResponse'
    | 'expiresAt'
  >
>;
