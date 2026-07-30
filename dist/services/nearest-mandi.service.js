import { env } from '../config/env.js';
import { LOCATION_CATALOGUE } from '../data/location-aliases.js';
const EARTH_RADIUS_KM = 6371;
const toRadians = (value) => (value * Math.PI) / 180;
export const haversineDistanceKm = (from, to) => {
    const deltaLatitude = toRadians(to.latitude - from.latitude);
    const deltaLongitude = toRadians(to.longitude - from.longitude);
    const fromLatitude = toRadians(from.latitude);
    const toLatitude = toRadians(to.latitude);
    const a = Math.sin(deltaLatitude / 2) ** 2 +
        Math.cos(fromLatitude) *
            Math.cos(toLatitude) *
            Math.sin(deltaLongitude / 2) ** 2;
    return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
export class NearestMandiService {
    findNearestMandis(input) {
        return LOCATION_CATALOGUE.filter((location) => location.type === 'MARKET' &&
            location.latitude !== null &&
            location.longitude !== null &&
            location.state !== null &&
            location.district !== null)
            .map((location) => ({
            market: location.canonicalName,
            district: location.district,
            state: location.state,
            latitude: location.latitude,
            longitude: location.longitude,
            distanceKm: haversineDistanceKm(input, {
                latitude: location.latitude,
                longitude: location.longitude,
            }),
        }))
            .filter((mandi) => mandi.distanceKm <= env.location.nearestMandiRadiusKm)
            .sort((left, right) => left.distanceKm - right.distanceKm)
            .slice(0, env.location.nearestMandiMaxResults)
            .map((mandi) => ({
            ...mandi,
            distanceKm: Number(mandi.distanceKm.toFixed(1)),
        }));
    }
}
//# sourceMappingURL=nearest-mandi.service.js.map