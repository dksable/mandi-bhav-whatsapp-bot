import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const optionalWhenDisabled = z.string().trim().optional();
const envSchema = z
    .object({
    NODE_ENV: z.enum(['development', 'production', 'test']),
    PORT: z.coerce.number().int().positive().max(65535),
    APP_NAME: z.string().trim().min(1),
    DATA_GOV_API_KEY: z.string().trim().min(1),
    DATA_GOV_RESOURCE_ID: z.string().trim().min(1),
    DATA_GOV_BASE_URL: z.string().trim().url(),
    DATA_GOV_DEFAULT_LIMIT: z.coerce.number().int().min(1).max(100),
    DATA_GOV_TIMEOUT_MS: z.coerce.number().int().positive(),
    MANDI_CACHE_ENABLED: z
        .enum(['true', 'false'])
        .transform((value) => value === 'true'),
    MANDI_CACHE_TTL_SECONDS: z.coerce.number().int().positive(),
    MANDI_CACHE_MAX_ENTRIES: z.coerce.number().int().positive(),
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
        ttlSeconds: parsedEnv.data.MANDI_CACHE_TTL_SECONDS,
        maxEntries: parsedEnv.data.MANDI_CACHE_MAX_ENTRIES,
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
        configured: parsedEnv.data.WHATSAPP_API_ENABLED &&
            Boolean(parsedEnv.data.WHATSAPP_GRAPH_API_VERSION) &&
            Boolean(parsedEnv.data.WHATSAPP_PHONE_NUMBER_ID) &&
            Boolean(parsedEnv.data.WHATSAPP_ACCESS_TOKEN) &&
            Boolean(parsedEnv.data.WHATSAPP_VERIFY_TOKEN) &&
            Boolean(parsedEnv.data.WHATSAPP_APP_SECRET),
    },
};
//# sourceMappingURL=env.js.map