import type { IncomingWhatsAppAudioMessage } from '../types/whatsapp.types.js';
import type { DownloadedWhatsAppMedia, SpeechToTextProvider } from '../types/voice.types.js';
import { AudioConversionService } from './audio-conversion.service.js';
import { AudioValidationService } from './audio-validation.service.js';
import { type VoiceConcurrencyLimiter } from './voice-concurrency-limiter.js';
import { VoiceTempFileService } from './voice-temp-file.service.js';
type ServiceOptions = {
    requestId: string;
    contextKey?: string | undefined;
    phoneNumber?: string | undefined;
};
type ConversationResponder = {
    respond(message: string, limit: number, options: ServiceOptions): Promise<{
        replyText: string;
        language: string;
        status: string;
    }>;
};
type WhatsAppReplySender = {
    sendTextReply(input: {
        to: string;
        replyText: string;
        incomingMessageId?: string | undefined;
    }, options: ServiceOptions): Promise<unknown>;
};
type MediaDownloader = {
    downloadAudio(input: {
        mediaId: string;
        webhookMimeType: string | null;
        webhookSha256: string | null;
    }, options: {
        requestId: string;
        messageId: string;
    }): Promise<DownloadedWhatsAppMedia>;
};
export declare class VoiceMessageService {
    private readonly mediaClient;
    private readonly audioValidationService;
    private readonly audioConversionService;
    private readonly speechToTextProvider;
    private readonly conversationService;
    private readonly whatsappMessageService;
    private readonly tempFileService;
    private readonly limiter;
    constructor(mediaClient?: MediaDownloader, audioValidationService?: AudioValidationService, audioConversionService?: AudioConversionService, speechToTextProvider?: SpeechToTextProvider, conversationService?: ConversationResponder, whatsappMessageService?: WhatsAppReplySender, tempFileService?: VoiceTempFileService, limiter?: VoiceConcurrencyLimiter);
    processVoiceMessage(message: IncomingWhatsAppAudioMessage, options: ServiceOptions): Promise<void>;
    private processVoiceMessageNow;
    private normalizeTranscriptionText;
    private sendSafeReply;
}
export {};
