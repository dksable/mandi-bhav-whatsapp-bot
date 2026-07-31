import '../src/config/env.js';
import {
  MandiService,
  clearMandiPriceCache,
} from '../src/services/mandi.service.js';

const writeResult = console.info.bind(console);
console.info = (): void => {};

const records = [
  {
    State: 'Madhya Pradesh',
    District: 'Indore',
    Market: 'Indore',
    Commodity: 'Wheat',
    Arrival_Date: '31/07/2026',
    Min_Price: '2300',
    Max_Price: '2500',
    Modal_Price: '2400',
  },
];

const durations = (
  values: number[],
): { averageDurationMs: number; p95DurationMs: number } => {
  const sorted = [...values].sort((left, right) => left - right);
  const p95Index = Math.max(0, Math.ceil(sorted.length * 0.95) - 1);

  return {
    averageDurationMs: Math.round(
      values.reduce((total, value) => total + value, 0) / values.length,
    ),
    p95DurationMs: sorted[p95Index] ?? 0,
  };
};

const runConcurrentScenario = async (
  scenario: string,
  requests: Array<() => Promise<unknown>>,
  externalApiCalls: () => number,
): Promise<void> => {
  const timings: number[] = [];

  await Promise.all(
    requests.map(async (request) => {
      const startedAt = Date.now();
      await request();
      timings.push(Date.now() - startedAt);
    }),
  );

  writeResult(
    JSON.stringify({
      scenario,
      externalApiCalls: externalApiCalls(),
      ...durations(timings),
    }),
  );
};

const runSequentialScenario = async (
  scenario: string,
  requests: Array<() => Promise<unknown>>,
  externalApiCalls: () => number,
): Promise<void> => {
  const timings: number[] = [];

  for (const request of requests) {
    const startedAt = Date.now();
    await request();
    timings.push(Date.now() - startedAt);
  }

  writeResult(
    JSON.stringify({
      scenario,
      externalApiCalls: externalApiCalls(),
      ...durations(timings),
    }),
  );
};

clearMandiPriceCache();

let externalCalls = 0;
const service = new MandiService({
  fetchMandiPrices: async () => {
    externalCalls += 1;
    await new Promise((resolve) => {
      setTimeout(resolve, 5);
    });
    return { records };
  },
});

await runSequentialScenario(
  '100 sequential identical requests',
  Array.from(
    { length: 100 },
    () => async () =>
      service.getMandiPrices(
        { commodity: 'Wheat', market: 'Indore', limit: 10, offset: 0 },
        { requestId: 'perf-sequential' },
      ),
  ),
  () => externalCalls,
);

clearMandiPriceCache();
externalCalls = 0;

await runConcurrentScenario(
  '50 concurrent identical requests',
  Array.from(
    { length: 50 },
    () => async () =>
      service.getMandiPrices(
        { commodity: 'Wheat', market: 'Indore', limit: 10, offset: 0 },
        { requestId: 'perf-concurrent' },
      ),
  ),
  () => externalCalls,
);
