import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';

type QueueItem<TValue> = {
  task: () => Promise<TValue>;
  resolve: (value: TValue) => void;
  reject: (reason: unknown) => void;
};

export class VoiceConcurrencyLimiter {
  private activeCount = 0;
  private readonly queue: Array<QueueItem<unknown>> = [];

  public constructor(
    private readonly maxConcurrent = env.voice.maxConcurrentTranscriptions,
    private readonly maxQueueSize = env.voice.maxQueueSize,
  ) {}

  public async run<TValue>(task: () => Promise<TValue>): Promise<TValue> {
    if (this.activeCount < this.maxConcurrent) {
      return this.execute(task);
    }

    if (this.queue.length >= this.maxQueueSize) {
      throw new VoiceProcessingError('VOICE_QUEUE_FULL');
    }

    return await new Promise<TValue>((resolve, reject) => {
      this.queue.push({
        task,
        resolve: resolve as (value: unknown) => void,
        reject,
      });
    });
  }

  public getStats(): { activeCount: number; queuedCount: number } {
    return {
      activeCount: this.activeCount,
      queuedCount: this.queue.length,
    };
  }

  private async execute<TValue>(task: () => Promise<TValue>): Promise<TValue> {
    this.activeCount += 1;

    try {
      return await task();
    } finally {
      this.activeCount -= 1;
      this.drain();
    }
  }

  private drain(): void {
    if (this.activeCount >= this.maxConcurrent) {
      return;
    }

    const next = this.queue.shift();

    if (!next) {
      return;
    }

    void this.execute(next.task).then(next.resolve, next.reject);
  }
}

export const voiceConcurrencyLimiter = new VoiceConcurrencyLimiter();
