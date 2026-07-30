import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
export class VoiceConcurrencyLimiter {
    maxConcurrent;
    maxQueueSize;
    activeCount = 0;
    queue = [];
    constructor(maxConcurrent = env.voice.maxConcurrentTranscriptions, maxQueueSize = env.voice.maxQueueSize) {
        this.maxConcurrent = maxConcurrent;
        this.maxQueueSize = maxQueueSize;
    }
    async run(task) {
        if (this.activeCount < this.maxConcurrent) {
            return this.execute(task);
        }
        if (this.queue.length >= this.maxQueueSize) {
            throw new VoiceProcessingError('VOICE_QUEUE_FULL');
        }
        return await new Promise((resolve, reject) => {
            this.queue.push({
                task,
                resolve: resolve,
                reject,
            });
        });
    }
    getStats() {
        return {
            activeCount: this.activeCount,
            queuedCount: this.queue.length,
        };
    }
    async execute(task) {
        this.activeCount += 1;
        try {
            return await task();
        }
        finally {
            this.activeCount -= 1;
            this.drain();
        }
    }
    drain() {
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
//# sourceMappingURL=voice-concurrency-limiter.js.map