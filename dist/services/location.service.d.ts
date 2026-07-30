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
export declare class LocationService {
    private readonly locationProvider;
    private readonly nearestMandiService;
    constructor(locationProvider?: LocationProvider, nearestMandiService?: NearestMandiService);
    resolveCoordinates(input: {
        latitude: number;
        longitude: number;
    }): Promise<LocationResolveResult>;
}
