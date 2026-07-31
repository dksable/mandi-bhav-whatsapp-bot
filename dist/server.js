import { env } from './config/env.js';
import { createApp } from './app.js';
import { mandiCacheService } from './services/mandi-cache.service.js';
import { mandiCacheWarmupService } from './services/mandi-cache-warmup.service.js';
import { logger } from './utils/logger.js';
const app = createApp();
const host = '0.0.0.0';
const port = env.port;
const server = app.listen(port, host, () => {
    logger.info(`${env.appName} is running`, {
        host,
        port,
        environment: env.nodeEnv,
    });
    mandiCacheWarmupService.start();
});
const shutdown = (signal) => {
    logger.warn(`Received ${signal}. Closing HTTP server.`);
    mandiCacheService.stopScheduler();
    server.close((error) => {
        if (error) {
            logger.error('Error while closing HTTP server', { error: error.message });
            process.exit(1);
        }
        logger.info('HTTP server closed.');
        process.exit(0);
    });
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
//# sourceMappingURL=server.js.map