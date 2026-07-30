export type VoiceErrorCategory = 'VOICE_MEDIA_DOWNLOAD_FAILED' | 'VOICE_FILE_TOO_LARGE' | 'VOICE_DURATION_EXCEEDED' | 'VOICE_FORMAT_UNSUPPORTED' | 'VOICE_CONVERSION_FAILED' | 'VOICE_TRANSCRIPTION_FAILED' | 'VOICE_TRANSCRIPTION_EMPTY' | 'VOICE_PROCESSING_TIMEOUT' | 'VOICE_QUEUE_FULL' | 'WHISPER_MODEL_NOT_FOUND';
export type TranscriptionResult = {
    text: string;
    detectedLanguage: string | null;
    durationSeconds: number | null;
    confidence: number | null;
    provider: string;
};
export type SpeechToTextInput = {
    filePath: string;
    mimeType: string | null;
    requestedLanguage?: string | null | undefined;
};
export type SpeechToTextProvider = {
    transcribe(input: SpeechToTextInput): Promise<TranscriptionResult>;
};
export type DownloadedWhatsAppMedia = {
    mediaId: string;
    mimeType: string | null;
    sha256: string | null;
    filePath: string;
    fileSizeBytes: number;
};
export type AudioValidationResult = {
    mimeType: string;
    fileSizeBytes: number;
};
export type AudioConversionResult = {
    outputPath: string;
    durationSeconds: number | null;
    converted: boolean;
};
export type VoiceReadinessStatus = {
    enabled: boolean;
    provider: string;
    binaryAvailable: boolean;
    modelAvailable: boolean;
    ffmpegAvailable: boolean;
};
