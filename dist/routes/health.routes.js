import { Router } from 'express';
import { APP_VERSION } from '../config/constants.js';
import { env } from '../config/env.js';
import { dataGovCircuitBreaker } from '../services/data-gov-circuit-breaker.service.js';
import { mandiCacheService } from '../services/mandi-cache.service.js';
import { successResponse } from '../utils/response.js';
import { getVoiceReadinessStatus } from '../utils/voice-readiness.js';
export const healthRouter = Router();
healthRouter.get('/', async (_req, res, next) => {
    try {
        const voice = await getVoiceReadinessStatus();
        const mandiCacheStats = await mandiCacheService.getStats();
        successResponse(res, 'Server is healthy', {
            app: env.appName,
            environment: env.nodeEnv,
            uptime: process.uptime().toFixed(2),
            timestamp: new Date().toISOString(),
            nodeVersion: process.version,
            version: APP_VERSION,
            integrations: {
                whatsapp: {
                    enabled: env.whatsapp.enabled,
                    configured: env.whatsapp.configured,
                },
                voice,
                location: {
                    enabled: env.location.enabled,
                    provider: env.location.provider,
                    configured: env.location.configured,
                },
                conversationContext: {
                    enabled: env.conversationContext.enabled,
                    storage: env.conversationContext.storage,
                },
                mandiApi: {
                    configured: Boolean(env.dataGov.apiKey && env.dataGov.resourceId),
                    circuitState: dataGovCircuitBreaker.getState(),
                },
                mandiCache: {
                    enabled: env.mandiCache.enabled,
                    provider: env.mandiCache.provider,
                    backgroundRefresh: env.mandiCache.backgroundRefreshEnabled,
                    entryCount: mandiCacheStats.entryCount,
                    inFlightCount: mandiCacheStats.inFlightCount,
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=health.routes.js.map