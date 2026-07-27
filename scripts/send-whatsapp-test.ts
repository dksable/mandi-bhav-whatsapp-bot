import 'dotenv/config';
import { env } from '../src/config/env.js';
import { WhatsAppClient } from '../src/clients/whatsapp.client.js';
import { maskPhoneNumber } from '../src/utils/phone-number-mask.js';

const [recipient, ...messageParts] = process.argv.slice(2);
const message = messageParts.join(' ').trim();

if (env.isProduction) {
  console.error('Manual WhatsApp test send is disabled in production.');
  process.exit(1);
}

if (!env.whatsapp.enabled || !env.whatsapp.configured) {
  console.error('WhatsApp API is not enabled or configured.');
  process.exit(1);
}

if (!recipient || !/^\d{8,15}$/.test(recipient) || message.length === 0) {
  console.error(
    'Usage: npm run whatsapp:test-send -- 919999999999 "Test message"',
  );
  process.exit(1);
}

try {
  const client = new WhatsAppClient();
  const result = await client.sendTextMessage(
    {
      to: recipient,
      body: message,
    },
    {
      requestId: 'manual-whatsapp-test',
    },
  );

  console.info('WhatsApp test message sent');
  console.info(`Recipient: ${maskPhoneNumber(recipient)}`);
  console.info(
    `Provider message ID: ${result.providerMessageId ?? 'not returned'}`,
  );
} catch (error) {
  console.error(
    `WhatsApp test send failed: ${
      error instanceof Error ? error.message : 'Unknown error'
    }`,
  );
  process.exit(1);
}
