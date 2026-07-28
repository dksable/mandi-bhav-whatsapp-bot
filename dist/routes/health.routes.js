import { Router } from 'express';
import { APP_VERSION } from '../config/constants.js';
import { env } from '../config/env.js';
import { successResponse } from '../utils/response.js';
export const healthRouter = Router();
healthRouter.get('/', (_req, res) => {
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
        },
    });
});
//# sourceMappingURL=health.routes.js.map