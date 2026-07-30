import { createLocationProvider } from '../clients/location-provider.factory.js';
import type { LocationProvider, NearbyMandi } from '../types/location.types.js';
import { NearestMandiService } from './nearest-mandi.service.js';

export type LocationResolveResult = {
  city: string | null;
  district: string | null;
  state: string | null;
  country: string | null;
  displayName: string | null;
  nearbyMandis: NearbyMandi[];
};

export class LocationService {
  public constructor(
    private readonly locationProvider: LocationProvider = createLocationProvider(),
    private readonly nearestMandiService = new NearestMandiService(),
  ) {}

  public async resolveCoordinates(input: {
    latitude: number;
    longitude: number;
  }): Promise<LocationResolveResult> {
    const resolved = await this.locationProvider.reverseGeocode(input);

    return {
      city: resolved.city,
      district: resolved.district,
      state: resolved.state,
      country: resolved.country,
      displayName: resolved.displayName,
      nearbyMandis: this.nearestMandiService.findNearestMandis({
        latitude: resolved.latitude,
        longitude: resolved.longitude,
      }),
    };
  }
}
