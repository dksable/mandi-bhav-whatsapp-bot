import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExternalServiceError } from '../../src/errors/external-service-error.js';
import { ConversationContextStore } from '../../src/services/conversation-context.store.js';
import { ConversationService } from '../../src/services/conversation.service.js';
import { InMemoryConversationMemoryRepository } from '../../src/modules/conversation/repository/in-memory-conversation-memory.repository.js';
import { ConversationMemoryService } from '../../src/modules/conversation/services/conversation-memory.service.js';
import { ConversationStatus } from '../../src/types/conversation.types.js';
import type {
  MandiPrice,
  MandiPricesResult,
} from '../../src/types/mandi.types.js';

const price = (overrides: Partial<MandiPrice> = {}): MandiPrice => ({
  state: 'Madhya Pradesh',
  district: 'Indore',
  market: 'Indore',
  commodity: 'Wheat',
  variety: 'Lokwan',
  grade: null,
  arrivalDate: '28/07/2026',
  minimumPrice: 2350,
  maximumPrice: 2520,
  modalPrice: 2440,
  unit: 'INR_PER_QUINTAL',
  source: 'DATA_GOV_IN',
  ...overrides,
});

const mandiResult = (prices: MandiPrice[]): MandiPricesResult => ({
  query: {
    commodity: 'Wheat',
    market: 'Indore',
  },
  count: prices.length,
  prices,
  limit: 3,
  offset: 0,
  cache: 'MISS',
  fetchedAt: '2026-07-28T10:00:00.000Z',
});

describe('ConversationService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['Namaste', ConversationStatus.GUIDANCE],
    ['help', ConversationStatus.GUIDANCE],
    ['Kal barish hogi kya?', ConversationStatus.UNSUPPORTED_INTENT],
    ['Indore mandi ka bhav', ConversationStatus.NEEDS_CLARIFICATION],
    ['Gehu ka bhav', ConversationStatus.NEEDS_CLARIFICATION],
  ])('does not call mandi service for %s', async (message, status) => {
    const serviceMock = {
      getMandiPrices: vi.fn(),
    };
    const service = new ConversationService(serviceMock);
    const result = await service.respond(message, 3, {
      requestId: 'request-1',
    });

    expect(result.status).toBe(status);
    expect(serviceMock.getMandiPrices).not.toHaveBeenCalled();
  });

  it('calls mandi service for complete request', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(serviceMock);
    const result = await service.respond('Indore mandi me gehu ka bhav', 3, {
      requestId: 'request-1',
    });

    expect(serviceMock.getMandiPrices).toHaveBeenCalledTimes(1);
    expect(result.status).toBe(ConversationStatus.DATA_FOUND);
    expect(result.replyText).toContain('Gehu ka Mandi Bhav');
  });

  it('uses multiple-result format for multiple markets', async () => {
    const serviceMock = {
      getMandiPrices: vi
        .fn()
        .mockResolvedValue(mandiResult([price(), price({ market: 'Sanwer' })])),
    };
    const service = new ConversationService(serviceMock);
    const result = await service.respond('Ujjain mandi me gehu ka bhav', 3, {
      requestId: 'request-1',
    });

    expect(result.status).toBe(ConversationStatus.MULTIPLE_RESULTS);
    expect(result.replyText).toContain('1. *Indore*');
  });

  it('uses no-data format', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([])),
    };
    const service = new ConversationService(serviceMock);
    const result = await service.respond('Indore mandi me gehu ka bhav', 3, {
      requestId: 'request-1',
    });

    expect(result.status).toBe(ConversationStatus.NO_DATA);
    expect(result.replyText).toContain('nahi mila');
  });

  it('uses translated timeout format', async () => {
    const serviceMock = {
      getMandiPrices: vi
        .fn()
        .mockRejectedValue(new ExternalServiceError('TIMEOUT')),
    };
    const service = new ConversationService(serviceMock);
    const result = await service.respond('Indore mandi me gehu ka bhav', 3, {
      requestId: 'request-1',
    });

    expect(result.status).toBe(ConversationStatus.EXTERNAL_SERVICE_ERROR);
    expect(result.replyText).toContain('zyada time');
  });

  it('uses safe external error format', async () => {
    const serviceMock = {
      getMandiPrices: vi
        .fn()
        .mockRejectedValue(new ExternalServiceError('UNAVAILABLE')),
    };
    const service = new ConversationService(serviceMock);
    const result = await service.respond('Wheat price in Indore mandi', 3, {
      requestId: 'request-1',
    });

    expect(result.status).toBe(ConversationStatus.EXTERNAL_SERVICE_ERROR);
    expect(result.replyText).toContain('currently unavailable');
  });

  it('completes commodity-first flow when user replies with location', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(
      serviceMock,
      new ConversationContextStore(),
    );

    const first = await service.respond('Gehu ka bhav', 3, {
      requestId: 'request-1',
      contextKey: 'context-1',
    });
    expect(first.replyText).toContain('Kis mandi');
    expect(serviceMock.getMandiPrices).not.toHaveBeenCalled();

    const second = await service.respond('Indore mandi', 3, {
      requestId: 'request-2',
      contextKey: 'context-1',
    });

    expect(first.status).toBe(ConversationStatus.NEEDS_CLARIFICATION);
    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        market: 'Indore',
      }),
      { requestId: 'request-2' },
    );
    expect(second.status).toBe(ConversationStatus.DATA_FOUND);
  });

  it('completes location-first flow when user replies with commodity', async () => {
    const contextStore = new ConversationContextStore();
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(serviceMock, contextStore);

    const first = await service.respond('Indore mandi', 3, {
      requestId: 'request-1',
      contextKey: 'context-1',
    });

    expect(first.status).toBe(ConversationStatus.NEEDS_CLARIFICATION);
    expect(first.replyText).toContain('Kaunsi fasal');
    expect(contextStore.get('context-1')).toMatchObject({
      expectedField: 'COMMODITY',
      market: 'Indore',
    });
    expect(serviceMock.getMandiPrices).not.toHaveBeenCalled();

    const second = await service.respond('Gehu', 3, {
      requestId: 'request-2',
      contextKey: 'context-1',
    });

    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        market: 'Indore',
      }),
      { requestId: 'request-2' },
    );
    expect(contextStore.get('context-1')).toMatchObject({
      expectedField: null,
      commodity: null,
      market: null,
    });
    expect(second.status).toBe(ConversationStatus.DATA_FOUND);
  });

  it('keeps voice first turn context for text second turn', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(
      serviceMock,
      new ConversationContextStore(),
    );

    const voiceTurn = await service.respond('Indore mandi', 3, {
      requestId: 'request-voice',
      contextKey: 'same-sender-context',
      phoneNumber: '919876543212',
    });
    const textTurn = await service.respond('Gehu', 3, {
      requestId: 'request-text',
      contextKey: 'same-sender-context',
      phoneNumber: '919876543212',
    });

    expect(voiceTurn.status).toBe(ConversationStatus.NEEDS_CLARIFICATION);
    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        market: 'Indore',
      }),
      { requestId: 'request-text' },
    );
    expect(textTurn.status).toBe(ConversationStatus.DATA_FOUND);
  });

  it('does not reuse expired pending context', async () => {
    vi.useFakeTimers();
    const contextStore = new ConversationContextStore();
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(serviceMock, contextStore);

    await service.respond('Gehu ka bhav', 3, {
      requestId: 'request-1',
      contextKey: 'context-expired',
    });
    vi.advanceTimersByTime(1_801_000);
    const result = await service.respond('Indore mandi', 3, {
      requestId: 'request-2',
      contextKey: 'context-expired',
    });

    expect(serviceMock.getMandiPrices).not.toHaveBeenCalled();
    expect(result.status).toBe(ConversationStatus.NEEDS_CLARIFICATION);
    expect(result.replyText).toContain('Kaunsi fasal');
  });

  it('reset clears pending context before the next turn', async () => {
    const contextStore = new ConversationContextStore();
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(serviceMock, contextStore);

    await service.respond('Gehu ka bhav', 3, {
      requestId: 'request-1',
      contextKey: 'context-reset',
    });
    const reset = await service.respond('reset context', 3, {
      requestId: 'request-2',
      contextKey: 'context-reset',
    });
    const next = await service.respond('Indore mandi', 3, {
      requestId: 'request-3',
      contextKey: 'context-reset',
    });

    expect(reset.status).toBe(ConversationStatus.GUIDANCE);
    expect(serviceMock.getMandiPrices).not.toHaveBeenCalled();
    expect(next.status).toBe(ConversationStatus.NEEDS_CLARIFICATION);
    expect(next.replyText).toContain('Kaunsi fasal');
  });

  it('current explicit values override stored pending context', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(
        mandiResult([
          price({
            market: 'Ujjain',
            district: 'Ujjain',
          }),
        ]),
      ),
    };
    const service = new ConversationService(
      serviceMock,
      new ConversationContextStore(),
    );

    await service.respond('Indore mandi', 3, {
      requestId: 'request-1',
      contextKey: 'context-override',
    });
    const result = await service.respond('Ujjain mandi me gehu ka bhav', 3, {
      requestId: 'request-2',
      contextKey: 'context-override',
    });

    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        market: 'Ujjain',
      }),
      { requestId: 'request-2' },
    );
    expect(result.status).toBe(ConversationStatus.DATA_FOUND);
  });

  it('uses saved preferred location for commodity-only follow-up', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const service = new ConversationService(
      serviceMock,
      new ConversationContextStore(),
    );

    const saved = await service.respond('set my location Indore', 3, {
      requestId: 'request-1',
      contextKey: 'context-1',
    });
    const result = await service.respond('Gehu ka bhav', 3, {
      requestId: 'request-2',
      contextKey: 'context-1',
    });

    expect(saved.replyText).toContain('Indore');
    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        market: 'Indore',
      }),
      { requestId: 'request-2' },
    );
    expect(result.status).toBe(ConversationStatus.DATA_FOUND);
  });

  it('uses phone conversation memory without requiring a context key', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(mandiResult([price()])),
    };
    const memoryService = new ConversationMemoryService(
      new InMemoryConversationMemoryRepository(),
    );
    const service = new ConversationService(
      serviceMock,
      new ConversationContextStore(),
      undefined,
      memoryService,
    );

    await service.respond('Indore mandi', 3, {
      requestId: 'request-1',
      phoneNumber: '919876543210',
    });
    const result = await service.respond('Gehu', 3, {
      requestId: 'request-2',
      phoneNumber: '919876543210',
    });

    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        market: 'Indore',
      }),
      { requestId: 'request-2' },
    );
    expect(result.status).toBe(ConversationStatus.DATA_FOUND);
  });

  it('uses state from phone memory without requiring a market', async () => {
    const serviceMock = {
      getMandiPrices: vi.fn().mockResolvedValue(
        mandiResult([
          price({
            market: 'Bhopal',
            district: 'Bhopal',
            state: 'Madhya Pradesh',
          }),
        ]),
      ),
    };
    const memoryService = new ConversationMemoryService(
      new InMemoryConversationMemoryRepository(),
    );
    const service = new ConversationService(
      serviceMock,
      new ConversationContextStore(),
      undefined,
      memoryService,
    );

    await service.respond('MP mandi ka bhav', 3, {
      requestId: 'request-1',
      phoneNumber: '919876543211',
    });
    const result = await service.respond('Gehu', 3, {
      requestId: 'request-2',
      phoneNumber: '919876543211',
    });

    expect(serviceMock.getMandiPrices).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'Wheat',
        state: 'Madhya Pradesh',
      }),
      { requestId: 'request-2' },
    );
    expect(result.status).toBe(ConversationStatus.DATA_FOUND);
  });
});
