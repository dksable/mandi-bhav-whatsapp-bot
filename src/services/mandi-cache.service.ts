import { InMemoryCacheProvider } from '../cache/in-memory-cache.provider.js';
import { env } from '../config/env.js';
import { ExternalServiceError } from '../errors/external-service-error.js';
import type {
  AsyncCacheProvider,
  CacheStats,
} from '../cache/async-cache.types.js';
import type { MandiPricesResult, MandiQuery } from '../types/mandi.types.js';
import { logger } from '../utils/logger.js';
import { dataGovCircuitBreaker } from './data-gov-circuit-breaker.service.js';
import {
  buildMandiCacheKey,
  buildMandiCachePrefix,
  describeMandiCacheKey,
  getMandiCacheCategory,
} from './mandi-cache-key.service.js';
import { mandiCacheMetricsService } from './mandi-cache-metrics.service.js';

export type CachePolicy = {
  freshTtlSeconds: number;
  staleTtlSeconds: number;
  cacheEmptyResults: boolean;
};

type ServiceOptions = {
  requestId: string;
};

type FetchFactory = () => Promise<MandiPricesResult>;

type HotKeyRegistration = {
  key: string;
  query: MandiQuery;
  factory: FetchFactory;
  accessTimestamps: number[];
};

const defaultCacheProvider = new InMemoryCacheProvider(
  env.mandiCache.maxEntries,
);

export const resolveCachePolicy = (query: MandiQuery): CachePolicy => {
  if (!query.commodity && !query.market && !query.district && !query.state) {
    return {
      freshTtlSeconds: env.mandiCache.latestTtlSeconds,
      staleTtlSeconds: env.mandiCache.latestStaleTtlSeconds,
      cacheEmptyResults: true,
    };
  }

  if (query.market && query.commodity) {
    return {
      freshTtlSeconds: env.mandiCache.marketTtlSeconds,
      staleTtlSeconds: env.mandiCache.marketStaleTtlSeconds,
      cacheEmptyResults: true,
    };
  }

  if (query.district) {
    return {
      freshTtlSeconds: env.mandiCache.districtTtlSeconds,
      staleTtlSeconds: env.mandiCache.districtStaleTtlSeconds,
      cacheEmptyResults: true,
    };
  }

  if (query.commodity) {
    return {
      freshTtlSeconds: env.mandiCache.commodityTtlSeconds,
      staleTtlSeconds: env.mandiCache.commodityStaleTtlSeconds,
      cacheEmptyResults: true,
    };
  }

  return {
    freshTtlSeconds: env.mandiCache.latestTtlSeconds,
    staleTtlSeconds: env.mandiCache.latestStaleTtlSeconds,
    cacheEmptyResults: true,
  };
};

export class MandiCacheService {
  private readonly inFlightRequests = new Map<
    string,
    Promise<MandiPricesResult>
  >();
  private readonly hotKeys = new Map<string, HotKeyRegistration>();
  private readonly activeRefreshes = new Set<string>();
  private readonly refreshFailureCooldowns = new Map<string, number>();
  private refreshTimer: NodeJS.Timeout | null = null;

  public constructor(
    private readonly cacheProvider: AsyncCacheProvider = defaultCacheProvider,
  ) {
    this.startScheduler();
  }

  public async getOrFetch(
    query: MandiQuery,
    options: ServiceOptions,
    factory: FetchFactory,
  ): Promise<MandiPricesResult> {
    const startedAt = Date.now();
    const category = getMandiCacheCategory(query);
    const key = buildMandiCacheKey({ ...query, category });
    const keyDescription = describeMandiCacheKey(query);
    const policy = resolveCachePolicy(query);

    this.registerHotKey(key, query, factory);

    if (!env.mandiCache.enabled) {
      const result = await dataGovCircuitBreaker.execute(
        options.requestId,
        factory,
      );
      return { ...result, cache: 'BYPASS' };
    }

    const cached = await this.cacheProvider.get<MandiPricesResult>(key);

    if (cached?.status === 'FRESH') {
      const ageSeconds = Math.floor((Date.now() - cached.createdAt) / 1000);
      mandiCacheMetricsService.recordCachedResponse(Date.now() - startedAt);
      logger.info('Mandi price cache hit', {
        requestId: options.requestId,
        cacheCategory: category,
        cache: 'HIT',
        cacheAgeSeconds: ageSeconds,
        ...keyDescription,
        circuitState: dataGovCircuitBreaker.getState(),
        totalProcessingTimeMs: Date.now() - startedAt,
      });

      return {
        ...cached.value,
        cache: 'HIT',
      };
    }

    if (cached?.status === 'STALE') {
      const ageSeconds = Math.floor((Date.now() - cached.createdAt) / 1000);
      mandiCacheMetricsService.recordCachedResponse(Date.now() - startedAt);
      logger.warn('Mandi price stale cache hit', {
        requestId: options.requestId,
        cacheCategory: category,
        cache: 'STALE',
        cacheAgeSeconds: ageSeconds,
        backgroundRefreshTriggered: true,
        ...keyDescription,
        circuitState: dataGovCircuitBreaker.getState(),
        totalProcessingTimeMs: Date.now() - startedAt,
      });

      this.refreshInBackground(key, query, options, factory);

      return {
        ...cached.value,
        cache: 'STALE',
      };
    }

    logger.info('Mandi price cache miss', {
      requestId: options.requestId,
      cacheCategory: category,
      cache: 'MISS',
      ...keyDescription,
      circuitState: dataGovCircuitBreaker.getState(),
    });

    try {
      const result = await this.getOrCreateInFlightRequest(key, async () =>
        dataGovCircuitBreaker.execute(options.requestId, factory),
      );
      await this.writeResult(key, result, policy);
      return { ...result, cache: 'MISS' };
    } catch (error) {
      const fallback = await this.cacheProvider.get<MandiPricesResult>(key);

      if (fallback) {
        logger.warn('Returning stale mandi prices after upstream failure', {
          requestId: options.requestId,
          cacheCategory: category,
          cache: 'STALE',
          ...keyDescription,
          finalResponseSource: 'stale-cache',
        });

        return { ...fallback.value, cache: 'STALE' };
      }

      if (error instanceof ExternalServiceError) {
        throw error;
      }

      throw new ExternalServiceError('UNAVAILABLE');
    } finally {
      logger.info('Mandi cache request completed', {
        requestId: options.requestId,
        cacheCategory: category,
        totalProcessingTimeMs: Date.now() - startedAt,
      });
    }
  }

  public async invalidateLatestPrices(): Promise<number> {
    return this.cacheProvider.clearByPrefix(buildMandiCachePrefix('latest'));
  }

  public async invalidateCommodity(commodity: string): Promise<number> {
    return this.cacheProvider.clearByPrefix(
      buildMandiCachePrefix('commodity', { commodity }),
    );
  }

  public async invalidateMarket(
    market: string,
    state?: string,
  ): Promise<number> {
    void state;
    return this.cacheProvider.clearByPrefix(
      buildMandiCachePrefix('market', { market }),
    );
  }

  public async invalidateDistrict(
    district: string,
    state?: string,
  ): Promise<number> {
    void state;
    return this.cacheProvider.clearByPrefix(
      buildMandiCachePrefix('district', { district }),
    );
  }

  public async invalidateAllMandiCache(): Promise<void> {
    await this.cacheProvider.clear();
  }

  public async getStats(): Promise<CacheStats> {
    this.cacheProvider.setInFlightCount(this.inFlightRequests.size);
    return this.cacheProvider.getStats();
  }

  public stopScheduler(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  private async getOrCreateInFlightRequest(
    key: string,
    factory: FetchFactory,
  ): Promise<MandiPricesResult> {
    const existingRequest = this.inFlightRequests.get(key);

    if (existingRequest) {
      logger.info('Mandi price request deduplicated', {
        cacheCategory: key.split(':')[1] ?? 'unknown',
        requestDeduplicated: true,
      });
      return existingRequest;
    }

    const request = factory().finally(() => {
      this.inFlightRequests.delete(key);
      this.cacheProvider.setInFlightCount(this.inFlightRequests.size);
    });

    this.inFlightRequests.set(key, request);
    this.cacheProvider.setInFlightCount(this.inFlightRequests.size);
    return request;
  }

  private async writeResult(
    key: string,
    result: MandiPricesResult,
    policy: CachePolicy,
  ): Promise<void> {
    const cachePolicy =
      result.count === 0
        ? {
            freshTtlSeconds: env.mandiCache.emptyResultTtlSeconds,
            staleTtlSeconds: 0,
          }
        : policy;

    if (result.count > 0 || policy.cacheEmptyResults) {
      await this.cacheProvider.set(key, result, cachePolicy);
    }
  }

  private registerHotKey(
    key: string,
    query: MandiQuery,
    factory: FetchFactory,
  ): void {
    const now = Date.now();
    const windowStart = now - env.mandiCache.hotKeyWindowSeconds * 1000;
    const existing = this.hotKeys.get(key);
    const accessTimestamps = existing
      ? existing.accessTimestamps.filter(
          (timestamp) => timestamp >= windowStart,
        )
      : [];

    accessTimestamps.push(now);
    this.hotKeys.set(key, { key, query, factory, accessTimestamps });
  }

  private refreshInBackground(
    key: string,
    query: MandiQuery,
    options: ServiceOptions,
    factory: FetchFactory,
  ): void {
    if (!env.mandiCache.backgroundRefreshEnabled) {
      return;
    }

    void this.refreshKey(key, query, options, factory);
  }

  private async refreshKey(
    key: string,
    query: MandiQuery,
    options: ServiceOptions,
    factory: FetchFactory,
  ): Promise<void> {
    const cooldownUntil = this.refreshFailureCooldowns.get(key);

    if (
      this.activeRefreshes.has(key) ||
      (cooldownUntil !== undefined && Date.now() < cooldownUntil)
    ) {
      return;
    }

    this.activeRefreshes.add(key);
    mandiCacheMetricsService.recordBackgroundRefreshAttempt();

    try {
      const result = await dataGovCircuitBreaker.execute(
        options.requestId,
        factory,
      );
      await this.writeResult(key, result, resolveCachePolicy(query));
      this.refreshFailureCooldowns.delete(key);
      mandiCacheMetricsService.recordBackgroundRefreshSuccess();
      logger.info('Mandi background cache refresh succeeded', {
        requestId: options.requestId,
        cacheCategory: getMandiCacheCategory(query),
        refreshOutcome: 'success',
        ...describeMandiCacheKey(query),
      });
    } catch (error) {
      this.refreshFailureCooldowns.set(
        key,
        Date.now() + env.mandiCache.refreshFailureCooldownSeconds * 1000,
      );
      mandiCacheMetricsService.recordBackgroundRefreshFailure();
      logger.warn('Mandi background cache refresh failed', {
        requestId: options.requestId,
        cacheCategory: getMandiCacheCategory(query),
        refreshOutcome: 'failure',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      this.activeRefreshes.delete(key);
    }
  }

  private startScheduler(): void {
    if (!env.mandiCache.backgroundRefreshEnabled) {
      return;
    }

    this.refreshTimer = setInterval(() => {
      void this.refreshHotKeys();
    }, env.mandiCache.backgroundRefreshIntervalSeconds * 1000);

    this.refreshTimer.unref();
  }

  private async refreshHotKeys(): Promise<void> {
    const hotKeys = [...this.hotKeys.values()]
      .filter(
        (registration) =>
          registration.accessTimestamps.length >=
          env.mandiCache.hotKeyThreshold,
      )
      .slice(0, env.mandiCache.backgroundRefreshMaxKeys);

    for (
      let index = 0;
      index < hotKeys.length;
      index += env.mandiCache.backgroundRefreshConcurrency
    ) {
      const batch = hotKeys.slice(
        index,
        index + env.mandiCache.backgroundRefreshConcurrency,
      );

      await Promise.all(
        batch.map((registration) =>
          this.refreshKey(
            registration.key,
            registration.query,
            { requestId: 'background-refresh' },
            registration.factory,
          ),
        ),
      );
    }
  }
}

export const mandiCacheService = new MandiCacheService();
