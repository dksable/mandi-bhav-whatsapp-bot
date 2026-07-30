import { type AxiosInstance } from 'axios';
import type { LocationProvider, ResolvedLocation } from '../types/location.types.js';
export declare class NominatimLocationClient implements LocationProvider {
    private readonly httpClient;
    constructor(httpClient?: AxiosInstance);
    reverseGeocode(input: {
        latitude: number;
        longitude: number;
    }): Promise<ResolvedLocation>;
    private toResolvedLocation;
}
export declare const clearLocationCache: () => void;
