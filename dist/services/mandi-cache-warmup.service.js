import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { MandiGovService } from './mandi-gov.service.js';
export class MandiCacheWarmupService {
    mandiGovService;
    constructor(mandiGovService = new MandiGovService()) {
        this.mandiGovService = mandiGovService;
    }
    start() {
        if (!env.mandiCache.enabled || !env.mandiCache.warmupEnabled) {
            return;
        }
        void this.runWarmup();
    }
    async runWarmup() {
        const jobs = [
            ...env.mandiCache.warmupCommodities.map(() => 'commodity'),
            ...env.mandiCache.warmupMarkets.map(() => 'market'),
        ];
        logger.info('Mandi cache warmup started', {
            commodityCount: env.mandiCache.warmupCommodities.length,
            marketCount: env.mandiCache.warmupMarkets.length,
            limit: env.mandiCache.warmupLimit,
        });
        let commodityIndex = 0;
        let marketIndex = 0;
        for (let index = 0; index < jobs.length; index += env.mandiCache.backgroundRefreshConcurrency) {
            const batch = jobs.slice(index, index + env.mandiCache.backgroundRefreshConcurrency);
            await Promise.all(batch.map(async (job) => {
                try {
                    if (job === 'commodity') {
                        const commodity = env.mandiCache.warmupCommodities[commodityIndex];
                        commodityIndex += 1;
                        if (commodity) {
                            await this.mandiGovService.searchCommodity(commodity, undefined, undefined, undefined, { requestId: 'cache-warmup' }, env.mandiCache.warmupLimit);
                        }
                        return;
                    }
                    const market = env.mandiCache.warmupMarkets[marketIndex];
                    marketIndex += 1;
                    if (market) {
                        await this.mandiGovService.getMarketPrices(market, undefined, { requestId: 'cache-warmup' }, env.mandiCache.warmupLimit);
                    }
                }
                catch (error) {
                    logger.warn('Mandi cache warmup item failed', {
                        job,
                        error: error instanceof Error ? error.message : 'Unknown error',
                    });
                }
            }));
        }
        logger.info('Mandi cache warmup completed');
    }
}
export const mandiCacheWarmupService = new MandiCacheWarmupService();
//# sourceMappingURL=mandi-cache-warmup.service.js.map