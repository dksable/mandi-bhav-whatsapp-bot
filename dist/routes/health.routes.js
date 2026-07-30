import { Router } from 'express';
import { APP_VERSION } from '../config/constants.js';
import { env } from '../config/env.js';
import { successResponse } from '../utils/response.js';
import { getVoiceReadinessStatus } from '../utils/voice-readiness.js';
export const healthRouter = Router();
healthRouter.get('/', async (_req, res, next) => {
    try {
        const voice = await getVoiceReadinessStatus();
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
            },
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=health.routes.js.map