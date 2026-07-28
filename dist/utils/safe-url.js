const SENSITIVE_QUERY_KEYS = new Set([
    'hub.verify_token',
    'verify_token',
    'access_token',
    'api-key',
    'api_key',
    'token',
    'secret',
]);
export const sanitizeUrlForLogging = (url) => {
    try {
        const parsedUrl = new URL(url, 'http://localhost');
        for (const key of parsedUrl.searchParams.keys()) {
            if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
                parsedUrl.searchParams.set(key, '[REDACTED]');
            }
        }
        return `${parsedUrl.pathname}${parsedUrl.search}`;
    }
    catch {
        return url;
    }
};
//# sourceMappingURL=safe-url.js.map