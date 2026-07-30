import { parseMessage } from '../src/parsers/message.parser.js';
import { LocationResolutionService } from '../src/services/location-resolution.service.js';

const message = process.argv.slice(2).join(' ').trim();

if (message.length === 0) {
  console.error('Usage: npm run location:test -- "Gehu ka bhav"');
  process.exit(1);
}

const parsedMessage = parseMessage(message);
const locationResolution = new LocationResolutionService().resolveTextLocation(
  parsedMessage.normalisedMessage,
);

console.info(
  JSON.stringify(
    {
      parsed: {
        intent: parsedMessage.intent,
        language: parsedMessage.language,
        commodity: parsedMessage.commodity,
        market: parsedMessage.market,
        district: parsedMessage.district,
        state: parsedMessage.state,
        missingFields: parsedMessage.missingFields,
      },
      locationResolution,
    },
    null,
    2,
  ),
);
