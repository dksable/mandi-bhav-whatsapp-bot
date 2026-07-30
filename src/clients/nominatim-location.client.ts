import axios, { AxiosError, type AxiosInstance } from 'axios';
import { env } from '../config/env.js';
import { MemoryCache } from '../cache/memoryCache.js';
import { LocationError } from '../errors/location-error.js';
import type {
  LocationProvider,
  ResolvedLocation,
} from '../types/location.types.js';
import { logger } from '../utils/logger.js';

type NominatimResponse = {
  display_name?: string;
  lat?: string;
  lon?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state_district?: string;
    state?: string;
    country?: string;
  };
};

const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const locationCache = new MemoryCache<ResolvedLocation>(
  env.location.cacheTtlSeconds * 1000,
  env.location.cacheMaxEntries,
);

let lastRequestAt = 0;

const roundCoordinate = (value: number): number =>
  Number(value.toFixed(env.location.coordinatePrecision));

const coordinateCacheKey = (latitude: number, longitude: number): string =>
  `${roundCoordinate(latitude)},${roundCoordinate(longitude)}`;

const throttle = async (): Promise<void> => {
  const elapsed = Date.now() - lastRequestAt;
  const waitMs = Math.max(0, 1000 - elapsed);

  if (waitMs > 0) {
    await new Promise((resolve) => {
      setTimeout(resolve, waitMs);
    });
  }

  lastRequestAt = Date.now();
};

const toLocationError = (error: unknown): LocationError => {
  if (!axios.isAxiosError(error)) {
    return new LocationError('LOCATION_PROVIDER_UNAVAILABLE');
  }

  if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
    return new LocationError('LOCATION_PROVIDER_TIMEOUT');
  }

  const status = error.response?.status ?? 500;

  return new LocationError(
    RETRYABLE_STATUS_CODES.has(status)
      ? 'LOCATION_PROVIDER_UNAVAILABLE'
      : 'LOCATION_NOT_FOUND',
  );
};

export class NominatimLocationClient implements LocationProvider {
  private readonly httpClient: AxiosInstance;

  public constructor(httpClient?: AxiosInstance) {
    this.httpClient =
      httpClient ??
      axios.create({
        baseURL: env.location.nominatimBaseUrl,
        timeout: env.location.providerTimeoutMs,
        headers: {
          'User-Agent': env.location.nominatimUserAgent,
        },
      });
  }

  public async reverseGeocode(input: {
    latitude: number;
    longitude: number;
  }): Promise<ResolvedLocation> {
    const key = coordinateCacheKey(input.latitude, input.longitude);
    const cached = locationCache.get(key);

    if (cached) {
      logger.info('Reverse geocoding cache hit', {
        geocoderCache: 'HIT',
        coordinatePrecision: env.location.coordinatePrecision,
      });
      return cached;
    }

    logger.info('Reverse geocoding cache miss', {
      geocoderCache: 'MISS',
      coordinatePrecision: env.location.coordinatePrecision,
    });

    await throttle();
    const startedAt = Date.now();

    try {
      const response = await this.httpClient.get<NominatimResponse>(
        '/reverse',
        {
          params: {
            format: 'jsonv2',
            lat: roundCoordinate(input.latitude),
            lon: roundCoordinate(input.longitude),
            addressdetails: 1,
          },
        },
      );

      const resolved = this.toResolvedLocation(response.data, input);
      locationCache.set(key, resolved);

      logger.info('Reverse geocoding completed', {
        provider: 'nominatim',
        geocodingDurationMs: Date.now() - startedAt,
        city: resolved.city,
        district: resolved.district,
        state: resolved.state,
      });

      return resolved;
    } catch (error) {
      const locationError = toLocationError(error);
      logger.warn('Reverse geocoding failed', {
        provider: 'nominatim',
        category: locationError.category,
        geocodingDurationMs: Date.now() - startedAt,
      });
      throw locationError;
    }
  }

  private toResolvedLocation(
    response: NominatimResponse,
    fallback: { latitude: number; longitude: number },
  ): ResolvedLocation {
    const latitude = Number(response.lat ?? fallback.latitude);
    const longitude = Number(response.lon ?? fallback.longitude);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new LocationError('LOCATION_NOT_FOUND');
    }

    const address = response.address ?? {};

    return {
      city: address.city ?? address.town ?? address.village ?? null,
      district: address.state_district ?? address.county ?? null,
      state: address.state ?? null,
      country: address.country ?? null,
      displayName: response.display_name ?? null,
      latitude,
      longitude,
      provider: 'nominatim',
    };
  }
}

export const clearLocationCache = (): void => {
  locationCache.clear();
};
