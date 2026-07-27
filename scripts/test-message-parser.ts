import { parseMessage } from '../src/parsers/message.parser.js';

const message = process.argv.slice(2).join(' ').trim();

if (message.length === 0) {
  console.error('Usage: npm run test:parser -- "Indore mandi me gehu ka bhav"');
  process.exit(1);
}

const parsedMessage = parseMessage(message);

console.info(
  JSON.stringify(
    {
      intent: parsedMessage.intent,
      language: parsedMessage.language,
      commodity: parsedMessage.commodity,
      market: parsedMessage.market,
      district: parsedMessage.district,
      state: parsedMessage.state,
      missingFields: parsedMessage.missingFields,
      confidence: parsedMessage.confidence,
    },
    null,
    2,
  ),
);
