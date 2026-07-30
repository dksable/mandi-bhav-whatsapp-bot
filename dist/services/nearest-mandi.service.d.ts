import type { NearbyMandi } from '../types/location.types.js';
export declare const haversineDistanceKm: (from: {
    latitude: number;
    longitude: number;
}, to: {
    latitude: number;
    longitude: number;
}) => number;
export declare class NearestMandiService {
    findNearestMandis(input: {
        latitude: number;
        longitude: number;
    }): NearbyMandi[];
}
