import { type AxiosInstance } from 'axios';
import { VoiceTempFileService } from '../services/voice-temp-file.service.js';
import type { DownloadedWhatsAppMedia } from '../types/voice.types.js';
export declare class WhatsAppMediaClient {
    private readonly tempFileService;
    private readonly metadataClient;
    private readonly downloadClient;
    constructor(metadataClient?: AxiosInstance, downloadClient?: AxiosInstance, tempFileService?: VoiceTempFileService);
    downloadAudio(input: {
        mediaId: string;
        webhookMimeType: string | null;
        webhookSha256: string | null;
    }, options: {
        requestId: string;
        messageId: string;
    }): Promise<DownloadedWhatsAppMedia>;
    private fetchMetadata;
}
