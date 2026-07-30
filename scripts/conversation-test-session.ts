import type { MandiPricesResult } from '../src/types/mandi.types.js';
import { ConversationContextStore } from '../src/services/conversation-context.store.js';
import { ConversationService } from '../src/services/conversation.service.js';

const messages =
  process.argv.slice(2).length > 0
    ? process.argv.slice(2)
    : ['Gehu ka bhav', 'Indore mandi'];

const mockMandiResult: MandiPricesResult = {
  query: {
    commodity: 'Wheat',
    market: 'Indore',
  },
  count: 1,
  prices: [
    {
      state: 'Madhya Pradesh',
      district: 'Indore',
      market: 'Indore',
      commodity: 'Wheat',
      variety: 'Lokwan',
      grade: null,
      arrivalDate: '27/07/2026',
      minimumPrice: 2350,
      maximumPrice: 2520,
      modalPrice: 2440,
      unit: 'INR_PER_QUINTAL',
      source: 'DATA_GOV_IN',
    },
  ],
  limit: 3,
  offset: 0,
  cache: 'MISS',
  fetchedAt: new Date().toISOString(),
};

const service = new ConversationService(
  {
    getMandiPrices: () => Promise.resolve(mockMandiResult),
  },
  new ConversationContextStore(),
);

for (const [index, message] of messages.entries()) {
  const response = await service.respond(message, 3, {
    requestId: `session-${index + 1}`,
    contextKey: 'local-session',
  });

  console.info(`\nUser: ${message}`);
  console.info(`Bot: ${response.replyText}`);
}
