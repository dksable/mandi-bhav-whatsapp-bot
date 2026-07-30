import type { AudioValidationResult } from '../types/voice.types.js';
export declare const normalizeAudioMimeType: (mimeType: string | null) => string | null;
export declare const isSupportedAudioMimeType: (mimeType: string | null) => boolean;
export declare class AudioValidationService {
    validateMimeType(mimeType: string | null): string;
    validateFile(input: {
        filePath: string;
        mimeType: string | null;
        fileSizeBytes?: number | undefined;
    }): Promise<AudioValidationResult>;
    validateDuration(durationSeconds: number | null): void;
}
