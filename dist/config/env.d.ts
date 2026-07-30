export declare const env: {
    readonly nodeEnv: "development" | "production" | "test";
    readonly port: number;
    readonly appName: string;
    readonly isProduction: boolean;
    readonly dataGov: {
        readonly apiKey: string;
        readonly resourceId: string;
        readonly baseUrl: string;
        readonly defaultLimit: number;
        readonly timeoutMs: number;
    };
    readonly mandiCache: {
        readonly enabled: boolean;
        readonly ttlSeconds: number;
        readonly maxEntries: number;
    };
    readonly whatsapp: {
        readonly enabled: boolean;
        readonly graphApiVersion: string;
        readonly phoneNumberId: string;
        readonly businessAccountId: string;
        readonly accessToken: string;
        readonly verifyToken: string;
        readonly appSecret: string;
        readonly apiBaseUrl: string;
        readonly requestTimeoutMs: number;
        readonly maxRetries: number;
        readonly signatureValidationEnabled: boolean;
        readonly replyContextEnabled: boolean;
        readonly dedupTtlSeconds: number;
        readonly dedupMaxEntries: number;
        readonly debugLogging: boolean;
        readonly configured: boolean;
    };
    readonly voice: {
        readonly enabled: boolean;
        readonly whisperProvider: "whisper_cpp" | "mock";
        readonly whisperBinaryPath: string;
        readonly whisperModelPath: string;
        readonly whisperLanguageMode: string;
        readonly whisperTimeoutMs: number;
        readonly maxAudioSeconds: number;
        readonly maxFileSizeMb: number;
        readonly tempDir: string;
        readonly deleteTempFiles: boolean;
        readonly includeTranscriptionInReply: boolean;
        readonly maxConcurrentTranscriptions: number;
        readonly maxQueueSize: number;
        readonly whatsappMediaTimeoutMs: number;
        readonly ffmpegBinaryPath: string;
        readonly ffprobeBinaryPath: string;
    };
    readonly location: {
        readonly enabled: boolean;
        readonly provider: "mock" | "nominatim";
        readonly nominatimBaseUrl: string;
        readonly nominatimUserAgent: string;
        readonly providerTimeoutMs: number;
        readonly cacheTtlSeconds: number;
        readonly cacheMaxEntries: number;
        readonly coordinatePrecision: number;
        readonly nearestMandiMaxResults: number;
        readonly nearestMandiRadiusKm: number;
        readonly configured: boolean;
    };
    readonly conversationContext: {
        readonly enabled: boolean;
        readonly ttlSeconds: number;
        readonly maxEntries: number;
        readonly storage: "in-memory";
    };
    readonly smartSearch: {
        readonly enabled: boolean;
        readonly highConfidenceThreshold: number;
        readonly ambiguityThreshold: number;
        readonly minScoreGap: number;
        readonly maxCandidates: number;
        readonly cacheTtlSeconds: number;
        readonly cacheMaxEntries: number;
        readonly showAutoCorrection: boolean;
        readonly clarificationTtlSeconds: number;
    };
};
