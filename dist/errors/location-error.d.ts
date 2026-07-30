export type LocationErrorCategory = 'LOCATION_INVALID' | 'LOCATION_NOT_FOUND' | 'LOCATION_AMBIGUOUS' | 'LOCATION_PROVIDER_TIMEOUT' | 'LOCATION_PROVIDER_UNAVAILABLE' | 'NO_NEARBY_MANDI' | 'CONTEXT_EXPIRED' | 'CONTEXT_CAPACITY_EXCEEDED';
export declare class LocationError extends Error {
    readonly category: LocationErrorCategory;
    constructor(category: LocationErrorCategory);
}
