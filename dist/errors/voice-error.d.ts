import type { VoiceErrorCategory } from '../types/voice.types.js';
export declare class VoiceProcessingError extends Error {
    readonly category: VoiceErrorCategory;
    constructor(category: VoiceErrorCategory);
}
