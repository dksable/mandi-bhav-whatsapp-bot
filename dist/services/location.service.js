import { createLocationProvider } from '../clients/location-provider.factory.js';
import { NearestMandiService } from './nearest-mandi.service.js';
export class LocationService {
    locationProvider;
    nearestMandiService;
    constructor(locationProvider = createLocationProvider(), nearestMandiService = new NearestMandiService()) {
        this.locationProvider = locationProvider;
        this.nearestMandiService = nearestMandiService;
    }
    async resolveCoordinates(input) {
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
//# sourceMappingURL=location.service.js.map