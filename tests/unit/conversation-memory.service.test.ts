import { describe, expect, it } from 'vitest';
import { InMemoryConversationMemoryRepository } from '../../src/modules/conversation/repository/in-memory-conversation-memory.repository.js';
import { ConversationContextResolverService } from '../../src/modules/conversation/services/conversation-context-resolver.service.js';
import { ConversationMemoryService } from '../../src/modules/conversation/services/conversation-memory.service.js';
import { EntityExtractionService } from '../../src/modules/conversation/services/entity-extraction.service.js';

const createService = (): ConversationMemoryService =>
  new ConversationMemoryService(
    new InMemoryConversationMemoryRepository(),
    new EntityExtractionService(),
    new ConversationContextResolverService(),
  );

describe('ConversationMemoryService', () => {
  it('creates a conversation memory record', async () => {
    const service = createService();

    const memory = await service.createConversation('919876543210');

    expect(memory).toMatchObject({
      phoneNumber: '919876543210',
      language: 'UNKNOWN',
      currentIntent: null,
      crop: null,
      mandi: null,
    });
    expect(memory.conversationId).toHaveLength(64);
  });

  it('updates existing conversation memory', async () => {
    const service = createService();
    const memory = await service.createConversation('919876543210');

    const updated = await service.updateConversation(memory.conversationId, {
      crop: 'Wheat',
      mandi: 'Indore',
      currentIntent: 'MANDI_PRICE',
    });

    expect(updated).toMatchObject({
      crop: 'Wheat',
      mandi: 'Indore',
      currentIntent: 'MANDI_PRICE',
    });
  });

  it('expires inactive conversations', async () => {
    const service = createService();
    const memory = await service.createConversation('919876543210');

    await service.expireConversation(memory.conversationId);

    expect(await service.getConversation('919876543210')).toBeNull();
  });

  it('merges current crop with memory mandi', async () => {
    const service = createService();

    await service.processMessage({
      phoneNumber: '919876543210',
      message: 'Indore mandi',
    });
    const resolved = await service.processMessage({
      phoneNumber: '919876543210',
      message: 'Gehu',
    });

    expect(resolved).toMatchObject({
      resolvedIntent: 'MANDI_PRICE',
      crop: 'Wheat',
      mandi: 'Indore',
      missingFields: [],
      memoryUsed: true,
    });
  });

  it('detects missing crop and generates targeted follow-up', async () => {
    const service = createService();
    const resolved = await service.processMessage({
      phoneNumber: '919876543210',
      message: 'Indore mandi',
    });

    expect(service.resolveMissingEntities(resolved)).toEqual(['COMMODITY']);
    expect(service.followUpFor(resolved)).toContain('Kaunsi fasal');
  });

  it('extracts non-mandi domain entities for future modules', async () => {
    const service = createService();
    const weather = await service.processMessage({
      phoneNumber: '919876543210',
      message: 'Kal ka mausam',
    });
    const scheme = await service.processMessage({
      phoneNumber: '919876543210',
      message: 'PM Kisan Yojana',
    });

    expect(weather.resolvedIntent).toBe('WEATHER');
    expect(scheme.entities.governmentScheme).toBe('PM Kisan Yojana');
  });
});
