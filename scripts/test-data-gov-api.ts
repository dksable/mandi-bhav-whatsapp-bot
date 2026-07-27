import 'dotenv/config';
import axios from 'axios';
import { env } from '../src/config/env.js';

const params = {
  'api-key': env.dataGov.apiKey,
  format: 'json',
  limit: 5,
  offset: 0,
};

try {
  const response = await axios.get<unknown>(
    `${env.dataGov.baseUrl}/${env.dataGov.resourceId}`,
    {
      params,
      timeout: env.dataGov.timeoutMs,
    },
  );

  const body =
    typeof response.data === 'object' && response.data !== null
      ? response.data
      : {};
  const records =
    'records' in body && Array.isArray(body.records)
      ? (body.records as unknown[])
      : [];

  console.info('Data.gov.in verification summary');
  console.info(`Status: ${response.status}`);
  console.info(`Record count: ${records.length}`);

  const firstRecord = records[0];

  if (
    firstRecord !== undefined &&
    typeof firstRecord === 'object' &&
    firstRecord !== null
  ) {
    console.info('Sample record keys:', Object.keys(firstRecord).slice(0, 10));
  }
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`Data.gov.in verification failed: ${message}`);
  process.exit(1);
}
