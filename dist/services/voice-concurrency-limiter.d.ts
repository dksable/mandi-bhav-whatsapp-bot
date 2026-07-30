export declare class VoiceConcurrencyLimiter {
    private readonly maxConcurrent;
    private readonly maxQueueSize;
    private activeCount;
    private readonly queue;
    constructor(maxConcurrent?: number, maxQueueSize?: number);
    run<TValue>(task: () => Promise<TValue>): Promise<TValue>;
    getStats(): {
        activeCount: number;
        queuedCount: number;
    };
    private execute;
    private drain;
}
export declare const voiceConcurrencyLimiter: VoiceConcurrencyLimiter;
