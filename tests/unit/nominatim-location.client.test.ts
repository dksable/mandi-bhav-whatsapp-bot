import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearLocationCache,
  NominatimLocationClient,
} from '../../src/clients/nominatim-location.client.js';
import type { LocationError } from '../../src/errors/location-error.js';

type TestHttpClient = ConstructorParameters<typeof NominatimLocationClient>[0];

describe('NominatimLocationClient', () => {
  beforeEach(() => {
    clearLocationCache();
  });

  it('calls Nominatim reverse geocoding without user identifiers', async () => {
    const httpClient = {
      get: vi.fn().mockResolvedValue({
        data: {
          display_name: 'Indore, Madhya Pradesh, India',
          lat: '22.7196',
          lon: '75.8577',
          address: {
            city: 'Indore',
            state_district: 'Indore',
            state: 'Madhya Pradesh',
            country: 'India',
          },
        },
      }),
    };
    const client = new NominatimLocationClient(httpClient as TestHttpClient);

    const result = await client.reverseGeocode({
      latitude: 22.7196,
      longitude: 75.8577,
    });

    expect(httpClient.get).toHaveBeenCalledWith('/reverse', {
      params: {
        format: 'jsonv2',
        lat: 22.72,
        lon: 75.858,
        addressdetails: 1,
      },
    });
    expect(result).toMatchObject({
      city: 'Indore',
      district: 'Indore',
      state: 'Madhya Pradesh',
      provider: 'nominatim',
    });
  });

  it('maps upstream failures to location errors', async () => {
    const httpClient = {
      get: vi.fn().mockRejectedValue({
        isAxiosError: true,
        response: { status: 503 },
      }),
    };
    const client = new NominatimLocationClient(httpClient as TestHttpClient);

    await expect(
      client.reverseGeocode({ latitude: 22.7196, longitude: 75.8577 }),
    ).rejects.toMatchObject({
      category: 'LOCATION_PROVIDER_UNAVAILABLE',
    } satisfies Partial<LocationError>);
  });
});
