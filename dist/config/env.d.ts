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
};
