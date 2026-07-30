import { describe, expect, it } from 'vitest';
import { InMemoryConversationMemoryRepository } from '../../src/modules/conversation/repository/in-memory-conversation-memory.repository.js';

const baseInput = {
  phoneNumber: '919876543210',
  conversationId: 'conversation-1',
  language: 'HINGLISH' as const,
  currentIntent: 'MANDI_PRICE' as const,
  lastIntent: null,
  crop: null,
  mandi: 'Indore',
  district: 'Indore',
  state: 'Madhya Pradesh',
  context: {},
  lastQuestion: 'Indore mandi',
  lastResponse: null,
  expiresAt: new Date(Date.now() + 30 * 60 * 1000),
};

describe('InMemoryConversationMemoryRepository', () => {
  it('finds active records by conversation ID and phone number', async () => {
    const repository = new InMemoryConversationMemoryRepository();
    await repository.create(baseInput);

    await expect(
      repository.findByConversationId('conversation-1'),
    ).resolves.toMatchObject({
      conversationId: 'conversation-1',
      phoneNumber: '919876543210',
    });
    await expect(
      repository.findActiveByPhoneNumber('919876543210'),
    ).resolves.toMatchObject({
      mandi: 'Indore',
    });
  });

  it('returns null when updating a missing record', async () => {
    const repository = new InMemoryConversationMemoryRepository();

    await expect(
      repository.update('missing', { crop: 'Wheat' }),
    ).resolves.toBeNull();
  });

  it('clears records by phone number', async () => {
    const repository = new InMemoryConversationMemoryRepository();
    await repository.create(baseInput);

    await repository.clearByPhoneNumber('919876543210');

    await expect(
      repository.findActiveByPhoneNumber('919876543210'),
    ).resolves.toBeNull();
  });

  it('prunes expired records during lookup', async () => {
    const repository = new InMemoryConversationMemoryRepository();
    await repository.create({
      ...baseInput,
      expiresAt: new Date(Date.now() - 1000),
    });

    await expect(
      repository.findActiveByPhoneNumber('919876543210'),
    ).resolves.toBeNull();
  });
});
