import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const optionalWhenDisabled = z.string().trim().optional();
const envSchema = z
    .object({
    NODE_ENV: z.enum(['development', 'production', 'test']),
    PORT: z.coerce.number().int().positive().max(65535),
    APP_NAME: z.string().trim().min(1),
    APP_TIMEZONE: z.string().trim().min(1).default('Asia/Kolkata'),
    DATA_GOV_API_KEY: z.string().trim().min(1),
    DATA_GOV_RESOURCE_ID: z.string().trim().min(1),
    DATA_GOV_BASE_URL: z.string().trim().url(),
    DATA_GOV_DEFAULT_LIMIT: z.coerce.number().int().min(1).max(100),
    DATA_GOV_TIMEOUT_MS: z.coerce.number().int().positive(),
    MANDI_CACHE_ENABLED: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true'),
    MANDI_CACHE_PROVIDER: z.enum(['memory']).default('memory'),
    MANDI_CACHE_TTL_SECONDS: z.coerce.number().int().positive(),
    MANDI_CACHE_MAX_ENTRIES: z.coerce.number().int().positive(),
    MANDI_CACHE_LATEST_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(300),
    MANDI_CACHE_LATEST_STALE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(900),
    MANDI_CACHE_COMMODITY_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(600),
    MANDI_CACHE_COMMODITY_STALE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(1800),
    MANDI_CACHE_MARKET_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(600),
    MANDI_CACHE_MARKET_STALE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(1800),
    MANDI_CACHE_DISTRICT_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(600),
    MANDI_CACHE_DISTRICT_STALE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(1800),
    MANDI_CACHE_REFERENCE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(21600),
    MANDI_CACHE_REFERENCE_STALE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(86400),
    MANDI_CACHE_EMPTY_RESULT_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(60),
    MANDI_CACHE_BACKGROUND_REFRESH_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    MANDI_CACHE_BACKGROUND_REFRESH_INTERVAL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(300),
    MANDI_CACHE_BACKGROUND_REFRESH_CONCURRENCY: z.coerce
        .number()
        .int()
        .positive()
        .default(2),
    MANDI_CACHE_BACKGROUND_REFRESH_MAX_KEYS: z.coerce
        .number()
        .int()
        .positive()
        .default(20),
    MANDI_CACHE_REFRESH_FAILURE_COOLDOWN_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(120),
    MANDI_CACHE_HOT_KEY_THRESHOLD: z.coerce
        .number()
        .int()
        .positive()
        .default(10),
    MANDI_CACHE_HOT_KEY_WINDOW_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(900),
    MANDI_CACHE_WARMUP_ENABLED: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    MANDI_CACHE_WARMUP_COMMODITIES: z.string().trim().default(''),
    MANDI_CACHE_WARMUP_MARKETS: z.string().trim().default(''),
    MANDI_CACHE_WARMUP_LIMIT: z.coerce
        .number()
        .int()
        .positive()
        .max(100)
        .default(5),
    MANDI_FALLBACK_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    MANDI_FALLBACK_MAX_AGE_DAYS: z.coerce.number().int().positive().default(7),
    MANDI_FRESHNESS_RECENT_DAYS: z.coerce.number().int().positive().default(3),
    MANDI_FRESHNESS_OLD_DAYS: z.coerce.number().int().positive().default(7),
    MANDI_FALLBACK_ALLOW_DISTRICT: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    MANDI_FALLBACK_ALLOW_STATE: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    MANDI_FALLBACK_BACKGROUND_REFRESH: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    MANDI_FALLBACK_REFRESH_COOLDOWN_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(120),
    DATA_GOV_RETRY_MAX_ATTEMPTS: z.coerce
        .number()
        .int()
        .positive()
        .max(10)
        .default(3),
    DATA_GOV_RETRY_BASE_DELAY_MS: z.coerce
        .number()
        .int()
        .positive()
        .default(500),
    DATA_GOV_RETRY_MAX_DELAY_MS: z.coerce
        .number()
        .int()
        .positive()
        .default(5000),
    DATA_GOV_RETRY_JITTER: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    DATA_GOV_CIRCUIT_BREAKER_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    DATA_GOV_CIRCUIT_FAILURE_THRESHOLD: z.coerce
        .number()
        .int()
        .positive()
        .default(5),
    DATA_GOV_CIRCUIT_FAILURE_WINDOW_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(60),
    DATA_GOV_CIRCUIT_OPEN_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(30),
    WHATSAPP_API_ENABLED: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    WHATSAPP_GRAPH_API_VERSION: optionalWhenDisabled,
    WHATSAPP_PHONE_NUMBER_ID: optionalWhenDisabled,
    WHATSAPP_BUSINESS_ACCOUNT_ID: optionalWhenDisabled,
    WHATSAPP_ACCESS_TOKEN: optionalWhenDisabled,
    WHATSAPP_VERIFY_TOKEN: optionalWhenDisabled,
    WHATSAPP_APP_SECRET: optionalWhenDisabled,
    WHATSAPP_API_BASE_URL: z.string().trim().url().optional(),
    WHATSAPP_REQUEST_TIMEOUT_MS: z.coerce
        .number()
        .int()
        .positive()
        .default(10000),
    WHATSAPP_MAX_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
    WHATSAPP_SIGNATURE_VALIDATION_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    WHATSAPP_REPLY_CONTEXT_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    WHATSAPP_DEDUP_TTL_SECONDS: z.coerce.number().int().positive().default(600),
    WHATSAPP_DEDUP_MAX_ENTRIES: z.coerce
        .number()
        .int()
        .positive()
        .default(1000),
    WHATSAPP_DEBUG_LOGGING: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    WHATSAPP_BETTER_REPLY_UI_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    WHATSAPP_REPLY_MAX_RESULTS: z.coerce
        .number()
        .int()
        .positive()
        .max(10)
        .default(3),
    WHATSAPP_REPLY_MAX_CHARACTERS: z.coerce
        .number()
        .int()
        .positive()
        .max(4096)
        .default(3500),
    WHATSAPP_REPLY_SHOW_SOURCE: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    WHATSAPP_REPLY_SHOW_VARIETY: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    WHATSAPP_REPLY_SHOW_GRADE: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    WHATSAPP_REPLY_SHOW_FRESHNESS_NOTE: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    WHATSAPP_REPLY_DEFAULT_UNIT: z.enum(['quintal']).default('quintal'),
    VOICE_NOTES_ENABLED: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    WHISPER_PROVIDER: z.enum(['whisper_cpp', 'mock']).default('whisper_cpp'),
    WHISPER_BINARY_PATH: z
        .string()
        .trim()
        .min(1)
        .default('/app/whisper/whisper-cli'),
    WHISPER_MODEL_PATH: z
        .string()
        .trim()
        .min(1)
        .default('/app/models/ggml-tiny.bin'),
    WHISPER_LANGUAGE_MODE: z.string().trim().min(1).default('auto'),
    WHISPER_TIMEOUT_MS: z.coerce.number().int().positive().default(45000),
    WHISPER_MAX_AUDIO_SECONDS: z.coerce.number().int().positive().default(60),
    WHISPER_MAX_FILE_SIZE_MB: z.coerce.number().int().positive().default(10),
    VOICE_TEMP_DIR: z.string().trim().min(1).default('/tmp/mandi-bhav-voice'),
    VOICE_DELETE_TEMP_FILES: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    VOICE_INCLUDE_TRANSCRIPTION_IN_REPLY: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    VOICE_MAX_CONCURRENT_TRANSCRIPTIONS: z.coerce
        .number()
        .int()
        .positive()
        .default(1),
    VOICE_MAX_QUEUE_SIZE: z.coerce.number().int().min(0).default(5),
    WHATSAPP_MEDIA_TIMEOUT_MS: z.coerce
        .number()
        .int()
        .positive()
        .default(15000),
    FFMPEG_BINARY_PATH: z.string().trim().min(1).default('ffmpeg'),
    FFPROBE_BINARY_PATH: z.string().trim().min(1).default('ffprobe'),
    LOCATION_INTELLIGENCE_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    CONVERSATION_CONTEXT_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    CONVERSATION_CONTEXT_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(1800),
    CONVERSATION_CONTEXT_MAX_ENTRIES: z.coerce
        .number()
        .int()
        .positive()
        .default(5000),
    LOCATION_PROVIDER: z.enum(['nominatim', 'mock']).default('nominatim'),
    NOMINATIM_BASE_URL: z
        .string()
        .trim()
        .url()
        .default('https://nominatim.openstreetmap.org'),
    NOMINATIM_USER_AGENT: z.string().trim().min(1).default('KisanMitraAI/1.0'),
    LOCATION_PROVIDER_TIMEOUT_MS: z.coerce
        .number()
        .int()
        .positive()
        .default(10000),
    LOCATION_CACHE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(86400),
    LOCATION_CACHE_MAX_ENTRIES: z.coerce
        .number()
        .int()
        .positive()
        .default(1000),
    LOCATION_COORDINATE_PRECISION: z.coerce
        .number()
        .int()
        .min(0)
        .max(5)
        .default(3),
    NEAREST_MANDI_MAX_RESULTS: z.coerce
        .number()
        .int()
        .positive()
        .max(10)
        .default(3),
    NEAREST_MANDI_RADIUS_KM: z.coerce.number().positive().default(100),
    SMART_SEARCH_ENABLED: z
        .enum(['true', 'false'])
        .default('true')
        .transform((value) => value === 'true'),
    SMART_SEARCH_HIGH_CONFIDENCE_THRESHOLD: z.coerce
        .number()
        .min(0)
        .max(1)
        .default(0.88),
    SMART_SEARCH_AMBIGUITY_THRESHOLD: z.coerce
        .number()
        .min(0)
        .max(1)
        .default(0.75),
    SMART_SEARCH_MIN_SCORE_GAP: z.coerce.number().min(0).max(1).default(0.08),
    SMART_SEARCH_MAX_CANDIDATES: z.coerce
        .number()
        .int()
        .positive()
        .max(10)
        .default(3),
    SMART_SEARCH_CACHE_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(3600),
    SMART_SEARCH_CACHE_MAX_ENTRIES: z.coerce
        .number()
        .int()
        .positive()
        .default(5000),
    SMART_SEARCH_SHOW_AUTO_CORRECTION: z
        .enum(['true', 'false'])
        .default('false')
        .transform((value) => value === 'true'),
    SMART_SEARCH_CLARIFICATION_TTL_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(600),
})
    .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' &&
        !data.WHATSAPP_SIGNATURE_VALIDATION_ENABLED) {
        ctx.addIssue({
            code: 'custom',
            path: ['WHATSAPP_SIGNATURE_VALIDATION_ENABLED'],
            message: 'Signature validation cannot be disabled in production',
        });
    }
    if (!data.WHATSAPP_API_ENABLED) {
        return;
    }
    const requiredKeys = [
        'WHATSAPP_GRAPH_API_VERSION',
        'WHATSAPP_PHONE_NUMBER_ID',
        'WHATSAPP_BUSINESS_ACCOUNT_ID',
        'WHATSAPP_ACCESS_TOKEN',
        'WHATSAPP_VERIFY_TOKEN',
        'WHATSAPP_APP_SECRET',
        'WHATSAPP_API_BASE_URL',
    ];
    for (const key of requiredKeys) {
        if (!data[key] || data[key]?.trim().length === 0) {
            ctx.addIssue({
                code: 'custom',
                path: [key],
                message: `${key} is required when WhatsApp API is enabled`,
            });
        }
    }
});
const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    const errors = parsedEnv.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join(', ');
    throw new Error(`Invalid environment configuration: ${errors}`);
}
export const env = {
    nodeEnv: parsedEnv.data.NODE_ENV,
    port: parsedEnv.data.PORT,
    appName: parsedEnv.data.APP_NAME,
    appTimezone: parsedEnv.data.APP_TIMEZONE,
    isProduction: parsedEnv.data.NODE_ENV === 'production',
    dataGov: {
        apiKey: parsedEnv.data.DATA_GOV_API_KEY,
        resourceId: parsedEnv.data.DATA_GOV_RESOURCE_ID,
        baseUrl: parsedEnv.data.DATA_GOV_BASE_URL,
        defaultLimit: parsedEnv.data.DATA_GOV_DEFAULT_LIMIT,
        timeoutMs: parsedEnv.data.DATA_GOV_TIMEOUT_MS,
    },
    mandiCache: {
        enabled: parsedEnv.data.MANDI_CACHE_ENABLED,
        provider: parsedEnv.data.MANDI_CACHE_PROVIDER,
        ttlSeconds: parsedEnv.data.MANDI_CACHE_TTL_SECONDS,
        maxEntries: parsedEnv.data.MANDI_CACHE_MAX_ENTRIES,
        latestTtlSeconds: parsedEnv.data.MANDI_CACHE_LATEST_TTL_SECONDS,
        latestStaleTtlSeconds: parsedEnv.data.MANDI_CACHE_LATEST_STALE_TTL_SECONDS,
        commodityTtlSeconds: parsedEnv.data.MANDI_CACHE_COMMODITY_TTL_SECONDS,
        commodityStaleTtlSeconds: parsedEnv.data.MANDI_CACHE_COMMODITY_STALE_TTL_SECONDS,
        marketTtlSeconds: parsedEnv.data.MANDI_CACHE_MARKET_TTL_SECONDS,
        marketStaleTtlSeconds: parsedEnv.data.MANDI_CACHE_MARKET_STALE_TTL_SECONDS,
        districtTtlSeconds: parsedEnv.data.MANDI_CACHE_DISTRICT_TTL_SECONDS,
        districtStaleTtlSeconds: parsedEnv.data.MANDI_CACHE_DISTRICT_STALE_TTL_SECONDS,
        referenceTtlSeconds: parsedEnv.data.MANDI_CACHE_REFERENCE_TTL_SECONDS,
        referenceStaleTtlSeconds: parsedEnv.data.MANDI_CACHE_REFERENCE_STALE_TTL_SECONDS,
        emptyResultTtlSeconds: parsedEnv.data.MANDI_CACHE_EMPTY_RESULT_TTL_SECONDS,
        backgroundRefreshEnabled: parsedEnv.data.MANDI_CACHE_BACKGROUND_REFRESH_ENABLED,
        backgroundRefreshIntervalSeconds: parsedEnv.data.MANDI_CACHE_BACKGROUND_REFRESH_INTERVAL_SECONDS,
        backgroundRefreshConcurrency: parsedEnv.data.MANDI_CACHE_BACKGROUND_REFRESH_CONCURRENCY,
        backgroundRefreshMaxKeys: parsedEnv.data.MANDI_CACHE_BACKGROUND_REFRESH_MAX_KEYS,
        refreshFailureCooldownSeconds: parsedEnv.data.MANDI_CACHE_REFRESH_FAILURE_COOLDOWN_SECONDS,
        hotKeyThreshold: parsedEnv.data.MANDI_CACHE_HOT_KEY_THRESHOLD,
        hotKeyWindowSeconds: parsedEnv.data.MANDI_CACHE_HOT_KEY_WINDOW_SECONDS,
        warmupEnabled: parsedEnv.data.MANDI_CACHE_WARMUP_ENABLED,
        warmupCommodities: parsedEnv.data.MANDI_CACHE_WARMUP_COMMODITIES.split(',')
            .map((value) => value.trim())
            .filter(Boolean),
        warmupMarkets: parsedEnv.data.MANDI_CACHE_WARMUP_MARKETS.split(',')
            .map((value) => value.trim())
            .filter(Boolean),
        warmupLimit: parsedEnv.data.MANDI_CACHE_WARMUP_LIMIT,
    },
    mandiFallback: {
        enabled: parsedEnv.data.MANDI_FALLBACK_ENABLED,
        maxAgeDays: parsedEnv.data.MANDI_FALLBACK_MAX_AGE_DAYS,
        freshnessRecentDays: parsedEnv.data.MANDI_FRESHNESS_RECENT_DAYS,
        freshnessOldDays: parsedEnv.data.MANDI_FRESHNESS_OLD_DAYS,
        allowDistrict: parsedEnv.data.MANDI_FALLBACK_ALLOW_DISTRICT,
        allowState: parsedEnv.data.MANDI_FALLBACK_ALLOW_STATE,
        backgroundRefresh: parsedEnv.data.MANDI_FALLBACK_BACKGROUND_REFRESH,
        refreshCooldownSeconds: parsedEnv.data.MANDI_FALLBACK_REFRESH_COOLDOWN_SECONDS,
    },
    dataGovRetry: {
        maxAttempts: parsedEnv.data.DATA_GOV_RETRY_MAX_ATTEMPTS,
        baseDelayMs: parsedEnv.data.DATA_GOV_RETRY_BASE_DELAY_MS,
        maxDelayMs: parsedEnv.data.DATA_GOV_RETRY_MAX_DELAY_MS,
        jitter: parsedEnv.data.DATA_GOV_RETRY_JITTER,
    },
    dataGovCircuitBreaker: {
        enabled: parsedEnv.data.DATA_GOV_CIRCUIT_BREAKER_ENABLED,
        failureThreshold: parsedEnv.data.DATA_GOV_CIRCUIT_FAILURE_THRESHOLD,
        failureWindowSeconds: parsedEnv.data.DATA_GOV_CIRCUIT_FAILURE_WINDOW_SECONDS,
        openSeconds: parsedEnv.data.DATA_GOV_CIRCUIT_OPEN_SECONDS,
    },
    whatsapp: {
        enabled: parsedEnv.data.WHATSAPP_API_ENABLED,
        graphApiVersion: parsedEnv.data.WHATSAPP_GRAPH_API_VERSION ?? '',
        phoneNumberId: parsedEnv.data.WHATSAPP_PHONE_NUMBER_ID ?? '',
        businessAccountId: parsedEnv.data.WHATSAPP_BUSINESS_ACCOUNT_ID ?? '',
        accessToken: parsedEnv.data.WHATSAPP_ACCESS_TOKEN ?? '',
        verifyToken: parsedEnv.data.WHATSAPP_VERIFY_TOKEN ?? '',
        appSecret: parsedEnv.data.WHATSAPP_APP_SECRET ?? '',
        apiBaseUrl: parsedEnv.data.WHATSAPP_API_BASE_URL ?? 'https://graph.facebook.com',
        requestTimeoutMs: parsedEnv.data.WHATSAPP_REQUEST_TIMEOUT_MS,
        maxRetries: parsedEnv.data.WHATSAPP_MAX_RETRIES,
        signatureValidationEnabled: parsedEnv.data.WHATSAPP_SIGNATURE_VALIDATION_ENABLED,
        replyContextEnabled: parsedEnv.data.WHATSAPP_REPLY_CONTEXT_ENABLED,
        dedupTtlSeconds: parsedEnv.data.WHATSAPP_DEDUP_TTL_SECONDS,
        dedupMaxEntries: parsedEnv.data.WHATSAPP_DEDUP_MAX_ENTRIES,
        debugLogging: parsedEnv.data.WHATSAPP_DEBUG_LOGGING,
        betterReplyUiEnabled: parsedEnv.data.WHATSAPP_BETTER_REPLY_UI_ENABLED,
        replyMaxResults: parsedEnv.data.WHATSAPP_REPLY_MAX_RESULTS,
        replyMaxCharacters: parsedEnv.data.WHATSAPP_REPLY_MAX_CHARACTERS,
        replyShowSource: parsedEnv.data.WHATSAPP_REPLY_SHOW_SOURCE,
        replyShowVariety: parsedEnv.data.WHATSAPP_REPLY_SHOW_VARIETY,
        replyShowGrade: parsedEnv.data.WHATSAPP_REPLY_SHOW_GRADE,
        replyShowFreshnessNote: parsedEnv.data.WHATSAPP_REPLY_SHOW_FRESHNESS_NOTE,
        replyDefaultUnit: parsedEnv.data.WHATSAPP_REPLY_DEFAULT_UNIT,
        configured: parsedEnv.data.WHATSAPP_API_ENABLED &&
            Boolean(parsedEnv.data.WHATSAPP_GRAPH_API_VERSION) &&
            Boolean(parsedEnv.data.WHATSAPP_PHONE_NUMBER_ID) &&
            Boolean(parsedEnv.data.WHATSAPP_ACCESS_TOKEN) &&
            Boolean(parsedEnv.data.WHATSAPP_VERIFY_TOKEN) &&
            Boolean(parsedEnv.data.WHATSAPP_APP_SECRET),
    },
    voice: {
        enabled: parsedEnv.data.VOICE_NOTES_ENABLED,
        whisperProvider: parsedEnv.data.WHISPER_PROVIDER,
        whisperBinaryPath: parsedEnv.data.WHISPER_BINARY_PATH,
        whisperModelPath: parsedEnv.data.WHISPER_MODEL_PATH,
        whisperLanguageMode: parsedEnv.data.WHISPER_LANGUAGE_MODE,
        whisperTimeoutMs: parsedEnv.data.WHISPER_TIMEOUT_MS,
        maxAudioSeconds: parsedEnv.data.WHISPER_MAX_AUDIO_SECONDS,
        maxFileSizeMb: parsedEnv.data.WHISPER_MAX_FILE_SIZE_MB,
        tempDir: parsedEnv.data.VOICE_TEMP_DIR,
        deleteTempFiles: parsedEnv.data.VOICE_DELETE_TEMP_FILES,
        includeTranscriptionInReply: parsedEnv.data.VOICE_INCLUDE_TRANSCRIPTION_IN_REPLY &&
            parsedEnv.data.NODE_ENV === 'development',
        maxConcurrentTranscriptions: parsedEnv.data.VOICE_MAX_CONCURRENT_TRANSCRIPTIONS,
        maxQueueSize: parsedEnv.data.VOICE_MAX_QUEUE_SIZE,
        whatsappMediaTimeoutMs: parsedEnv.data.WHATSAPP_MEDIA_TIMEOUT_MS,
        ffmpegBinaryPath: parsedEnv.data.FFMPEG_BINARY_PATH,
        ffprobeBinaryPath: parsedEnv.data.FFPROBE_BINARY_PATH,
    },
    location: {
        enabled: parsedEnv.data.LOCATION_INTELLIGENCE_ENABLED,
        provider: parsedEnv.data.LOCATION_PROVIDER,
        nominatimBaseUrl: parsedEnv.data.NOMINATIM_BASE_URL,
        nominatimUserAgent: parsedEnv.data.NOMINATIM_USER_AGENT,
        providerTimeoutMs: parsedEnv.data.LOCATION_PROVIDER_TIMEOUT_MS,
        cacheTtlSeconds: parsedEnv.data.LOCATION_CACHE_TTL_SECONDS,
        cacheMaxEntries: parsedEnv.data.LOCATION_CACHE_MAX_ENTRIES,
        coordinatePrecision: parsedEnv.data.LOCATION_COORDINATE_PRECISION,
        nearestMandiMaxResults: parsedEnv.data.NEAREST_MANDI_MAX_RESULTS,
        nearestMandiRadiusKm: parsedEnv.data.NEAREST_MANDI_RADIUS_KM,
        configured: parsedEnv.data.LOCATION_PROVIDER.length > 0,
    },
    conversationContext: {
        enabled: parsedEnv.data.CONVERSATION_CONTEXT_ENABLED,
        ttlSeconds: parsedEnv.data.CONVERSATION_CONTEXT_TTL_SECONDS,
        maxEntries: parsedEnv.data.CONVERSATION_CONTEXT_MAX_ENTRIES,
        storage: 'in-memory',
    },
    smartSearch: {
        enabled: parsedEnv.data.SMART_SEARCH_ENABLED,
        highConfidenceThreshold: parsedEnv.data.SMART_SEARCH_HIGH_CONFIDENCE_THRESHOLD,
        ambiguityThreshold: parsedEnv.data.SMART_SEARCH_AMBIGUITY_THRESHOLD,
        minScoreGap: parsedEnv.data.SMART_SEARCH_MIN_SCORE_GAP,
        maxCandidates: parsedEnv.data.SMART_SEARCH_MAX_CANDIDATES,
        cacheTtlSeconds: parsedEnv.data.SMART_SEARCH_CACHE_TTL_SECONDS,
        cacheMaxEntries: parsedEnv.data.SMART_SEARCH_CACHE_MAX_ENTRIES,
        showAutoCorrection: parsedEnv.data.SMART_SEARCH_SHOW_AUTO_CORRECTION,
        clarificationTtlSeconds: parsedEnv.data.SMART_SEARCH_CLARIFICATION_TTL_SECONDS,
    },
};
//# sourceMappingURL=env.js.map