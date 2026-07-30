import { describe, expect, it } from 'vitest';
import { VoiceConcurrencyLimiter } from '../../src/services/voice-concurrency-limiter.js';

const deferred = <TValue>(): {
  promise: Promise<TValue>;
  resolve: (value: TValue) => void;
} => {
  let resolveValue: (value: TValue) => void = () => undefined;
  const promise = new Promise<TValue>((resolve) => {
    resolveValue = resolve;
  });

  return {
    promise,
    resolve: resolveValue,
  };
};

describe('VoiceConcurrencyLimiter', () => {
  it('runs only the configured number of tasks at once', async () => {
    const limiter = new VoiceConcurrencyLimiter(1, 1);
    const first = deferred<string>();
    const executionOrder: string[] = [];

    const firstRun = limiter.run(async () => {
      executionOrder.push('first-started');
      return await first.promise;
    });
    const secondRun = limiter.run(() => {
      executionOrder.push('second-started');
      return Promise.resolve('second');
    });

    expect(limiter.getStats()).toEqual({
      activeCount: 1,
      queuedCount: 1,
    });
    expect(executionOrder).toEqual(['first-started']);

    first.resolve('first');

    await expect(firstRun).resolves.toBe('first');
    await expect(secondRun).resolves.toBe('second');
    expect(executionOrder).toEqual(['first-started', 'second-started']);
  });

  it('rejects when the queue is full', async () => {
    const limiter = new VoiceConcurrencyLimiter(1, 0);
    const first = deferred<string>();

    void limiter.run(async () => await first.promise);

    await expect(limiter.run(() => Promise.resolve('second'))).rejects.toMatchObject({
      category: 'VOICE_QUEUE_FULL',
    });

    first.resolve('first');
  });
});
