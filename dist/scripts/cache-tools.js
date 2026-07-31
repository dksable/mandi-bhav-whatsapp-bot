import { mandiCacheService } from '../services/mandi-cache.service.js';
import { mandiCacheMetricsService } from '../services/mandi-cache-metrics.service.js';
const command = process.argv[2] ?? 'stats';
const target = process.argv[3] ?? 'mandi';
if (command === 'stats') {
    const stats = await mandiCacheService.getStats();
    const hitTotal = stats.hits + stats.misses + stats.staleHits;
    const hitRate = hitTotal === 0 ? 0 : stats.hits / hitTotal;
    console.info(JSON.stringify({
        ...stats,
        hitRate: Number(hitRate.toFixed(3)),
        mandi: mandiCacheMetricsService.snapshot(),
    }, null, 2));
    process.exit(0);
}
if (command === 'clear') {
    if (target === 'mandi') {
        await mandiCacheService.invalidateAllMandiCache();
        console.info('Mandi cache cleared');
        process.exit(0);
    }
    if (target.startsWith('commodity:')) {
        const commodity = target.replace('commodity:', '');
        const deleted = await mandiCacheService.invalidateCommodity(commodity);
        console.info(`Commodity cache entries cleared: ${deleted}`);
        process.exit(0);
    }
    if (target.startsWith('market:')) {
        const market = target.replace('market:', '');
        const deleted = await mandiCacheService.invalidateMarket(market);
        console.info(`Market cache entries cleared: ${deleted}`);
        process.exit(0);
    }
    if (target.startsWith('district:')) {
        const district = target.replace('district:', '');
        const deleted = await mandiCacheService.invalidateDistrict(district);
        console.info(`District cache entries cleared: ${deleted}`);
        process.exit(0);
    }
}
console.error('Usage: npm run cache:stats OR npm run cache:clear -- mandi');
process.exit(1);
//# sourceMappingURL=cache-tools.js.map