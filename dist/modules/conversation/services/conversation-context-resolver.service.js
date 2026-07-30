const mandiIntentCandidates = [
    'MANDI_PRICE',
    'SET_LOCATION',
    'CLEAR_LOCATION',
];
const inferIntent = (entities, memory) => {
    if (entities.intent !== 'UNKNOWN') {
        return entities.intent;
    }
    if (memory.currentIntent !== null &&
        (entities.crop !== null ||
            entities.mandi !== null ||
            entities.district !== null ||
            entities.state !== null)) {
        return memory.currentIntent;
    }
    if (entities.crop !== null ||
        entities.mandi !== null ||
        entities.district !== null ||
        entities.state !== null) {
        return 'MANDI_PRICE';
    }
    return memory.currentIntent ?? 'UNKNOWN';
};
const hasLocation = (input) => input.mandi !== null || input.district !== null || input.state !== null;
const missingFieldsFor = (input) => {
    if (!mandiIntentCandidates.includes(input.intent)) {
        return [];
    }
    const missingFields = [];
    if (input.crop === null && input.intent === 'MANDI_PRICE') {
        missingFields.push('COMMODITY');
    }
    if (!hasLocation(input)) {
        missingFields.push('LOCATION');
    }
    return missingFields;
};
export class ConversationContextResolverService {
    mergeContext(memory, entities) {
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
        const memoryUsed = (entities.crop === null && memory.crop !== null) ||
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
    resolveMissingEntities(resolved) {
        return resolved.missingFields;
    }
    toCompletedText(input) {
        if (input.intent !== 'MANDI_PRICE') {
            return '';
        }
        return [input.mandi, input.district, input.state, input.crop, 'mandi bhav']
            .filter((value) => value !== null && value.length > 0)
            .join(' ');
    }
}
//# sourceMappingURL=conversation-context-resolver.service.js.map