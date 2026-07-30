import { VoiceTempFileService } from './voice-temp-file.service.js';
import type { AudioConversionResult } from '../types/voice.types.js';
export declare class AudioConversionService {
    private readonly tempFileService;
    constructor(tempFileService?: VoiceTempFileService);
    normalizeToWav(input: {
        filePath: string;
        mimeType: string | null;
    }, options: {
        requestId: string;
        messageId: string;
    }): Promise<AudioConversionResult>;
    private probeDuration;
}
