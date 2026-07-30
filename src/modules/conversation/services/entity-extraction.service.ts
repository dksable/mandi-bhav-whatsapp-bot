import { parseMessage } from '../../../parsers/message.parser.js';
import { MessageIntent } from '../../../types/message.types.js';
import type {
  ConversationDomainIntent,
  ExtractedConversationEntities,
} from '../types/conversation-memory.types.js';

const SCHEME_PATTERNS = [
  { value: 'PM Kisan Yojana', terms: ['pm kisan', 'पीएम किसान'] },
  { value: 'Fasal Bima Yojana', terms: ['fasal bima', 'फसल बीमा'] },
];

const WEATHER_TERMS = ['mausam', 'weather', 'barish', 'rain', 'मौसम', 'बारिश'];
const DISEASE_TERMS = ['disease', 'rog', 'bimari', 'बीमारी', 'रोग'];
const PESTICIDE_TERMS = ['pesticide', 'keetnashak', 'कीटनाशक'];
const FERTILIZER_TERMS = ['fertilizer', 'khaad', 'खाद', 'उर्वरक'];

const includesAny = (message: string, terms: readonly string[]): boolean =>
  terms.some((term) => message.includes(term));

const detectDomainIntent = (
  parserIntent: MessageIntent,
  normalisedMessage: string,
): ConversationDomainIntent => {
  if (parserIntent === MessageIntent.MANDI_PRICE) {
    return 'MANDI_PRICE';
  }

  if (parserIntent === MessageIntent.GREETING) {
    return 'GREETING';
  }

  if (parserIntent === MessageIntent.HELP) {
    return 'HELP';
  }

  if (parserIntent === MessageIntent.SET_LOCATION) {
    return 'SET_LOCATION';
  }

  if (parserIntent === MessageIntent.CLEAR_LOCATION) {
    return 'CLEAR_LOCATION';
  }

  if (includesAny(normalisedMessage, WEATHER_TERMS)) {
    return 'WEATHER';
  }

  if (
    SCHEME_PATTERNS.some((scheme) =>
      includesAny(normalisedMessage, scheme.terms),
    )
  ) {
    return 'GOVERNMENT_SCHEME';
  }

  if (includesAny(normalisedMessage, DISEASE_TERMS)) {
    return 'CROP_DISEASE';
  }

  if (includesAny(normalisedMessage, PESTICIDE_TERMS)) {
    return 'PESTICIDE';
  }

  if (includesAny(normalisedMessage, FERTILIZER_TERMS)) {
    return 'FERTILIZER';
  }

  return 'UNKNOWN';
};

const detectScheme = (normalisedMessage: string): string | null =>
  SCHEME_PATTERNS.find((scheme) => includesAny(normalisedMessage, scheme.terms))
    ?.value ?? null;

export class EntityExtractionService {
  public extract(message: string): ExtractedConversationEntities {
    const parsed = parseMessage(message);
    const intent = detectDomainIntent(parsed.intent, parsed.normalisedMessage);

    return {
      crop: parsed.commodity,
      mandi: parsed.market,
      district: parsed.district,
      state: parsed.state,
      governmentScheme: detectScheme(parsed.normalisedMessage),
      weather: intent === 'WEATHER' ? parsed.originalMessage : null,
      disease: intent === 'CROP_DISEASE' ? parsed.originalMessage : null,
      pesticide: intent === 'PESTICIDE' ? parsed.originalMessage : null,
      fertilizer: intent === 'FERTILIZER' ? parsed.originalMessage : null,
      intent,
      language: parsed.language,
      confidence: parsed.confidence,
    };
  }
}
