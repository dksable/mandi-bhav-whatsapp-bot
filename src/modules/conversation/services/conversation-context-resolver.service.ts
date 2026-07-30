import type { MissingField } from '../../../types/message.types.js';
import type {
  ConversationDomainIntent,
  ConversationMemory,
  ExtractedConversationEntities,
  ResolvedConversationRequest,
} from '../types/conversation-memory.types.js';

const mandiIntentCandidates: ConversationDomainIntent[] = [
  'MANDI_PRICE',
  'SET_LOCATION',
  'CLEAR_LOCATION',
];

const inferIntent = (
  entities: ExtractedConversationEntities,
  memory: ConversationMemory,
): ConversationDomainIntent => {
  if (entities.intent !== 'UNKNOWN') {
    return entities.intent;
  }

  if (
    memory.currentIntent !== null &&
    (entities.crop !== null ||
      entities.mandi !== null ||
      entities.district !== null ||
      entities.state !== null)
  ) {
    return memory.currentIntent;
  }

  if (
    entities.crop !== null ||
    entities.mandi !== null ||
    entities.district !== null ||
    entities.state !== null
  ) {
    return 'MANDI_PRICE';
  }

  return memory.currentIntent ?? 'UNKNOWN';
};

const hasLocation = (input: {
  mandi: string | null;
  district: string | null;
  state: string | null;
}): boolean =>
  input.mandi !== null || input.district !== null || input.state !== null;

const missingFieldsFor = (input: {
  intent: ConversationDomainIntent;
  crop: string | null;
  mandi: string | null;
  district: string | null;
  state: string | null;
}): MissingField[] => {
  if (!mandiIntentCandidates.includes(input.intent)) {
    return [];
  }

  const missingFields: MissingField[] = [];

  if (input.crop === null && input.intent === 'MANDI_PRICE') {
    missingFields.push('COMMODITY');
  }

  if (!hasLocation(input)) {
    missingFields.push('LOCATION');
  }

  return missingFields;
};

export class ConversationContextResolverService {
  public mergeContext(
    memory: ConversationMemory,
    entities: ExtractedConversationEntities,
  ): ResolvedConversationRequest {
    const resolvedIntent = inferIntent(entities, memory);
    const crop = entities.crop ?? memory.crop;
    const mandi = entities.mandi ?? memory.mandi;
    const district = entities.district ?? memory.district;
    const state = entities.state ?? memory.state;
    const missingFields = missingFieldsFor({
      intent: resolvedIntent,
      crop,
      mandi,
      district,
      state,
    });
    const memoryUsed =
      (entities.crop === null && memory.crop !== null) ||
      (entities.mandi === null && memory.mandi !== null) ||
      (entities.district === null && memory.district !== null) ||
      (entities.state === null && memory.state !== null) ||
      (entities.intent === 'UNKNOWN' && memory.currentIntent !== null);

    return {
      memory,
      entities,
      resolvedIntent,
      crop,
      mandi,
      district,
      state,
      missingFields,
      memoryUsed,
      completedText: this.toCompletedText({
        intent: resolvedIntent,
        crop,
        mandi,
        district,
        state,
      }),
      confidence: memoryUsed
        ? Math.min(1, entities.confidence + 0.1)
        : entities.confidence,
    };
  }

  public resolveMissingEntities(
    resolved: ResolvedConversationRequest,
  ): MissingField[] {
    return resolved.missingFields;
  }

  private toCompletedText(input: {
    intent: ConversationDomainIntent;
    crop: string | null;
    mandi: string | null;
    district: string | null;
    state: string | null;
  }): string {
    if (input.intent !== 'MANDI_PRICE') {
      return '';
    }

    return [input.mandi, input.district, input.state, input.crop, 'mandi bhav']
      .filter((value): value is string => value !== null && value.length > 0)
      .join(' ');
  }
}
