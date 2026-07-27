import { formatSingleMandiPrice } from '../src/formatters/mandi-price.formatter.js';
import { parseMessage } from '../src/parsers/message.parser.js';

const args = process.argv.slice(2);
const mockMode = args.includes('--mock');
const message = args
  .filter((arg) => arg !== '--mock')
  .join(' ')
  .trim();

if (message.length === 0) {
  console.error(
    'Usage: npm run test:conversation -- "Indore mandi me gehu ka bhav" --mock',
  );
  process.exit(1);
}

const parsedMessage = parseMessage(message);

if (!mockMode) {
  console.info(
    'Live conversation testing should be done through POST /api/v1/conversation/respond after configuring data.gov.in credentials.',
  );
  console.info(
    'Use --mock to preview formatter output without external calls.',
  );
  process.exit(0);
}

const { replyText } = formatSingleMandiPrice(
  {
    state: 'Madhya Pradesh',
    district: 'Indore',
    market: parsedMessage.market ?? 'Indore',
    commodity: parsedMessage.commodity ?? 'Wheat',
    variety: 'Lokwan',
    grade: null,
    arrivalDate: '27/07/2026',
    minimumPrice: 2350,
    maximumPrice: 2520,
    modalPrice: 2440,
    unit: 'INR_PER_QUINTAL',
    source: 'DATA_GOV_IN',
  },
  parsedMessage,
);

console.info(replyText);
