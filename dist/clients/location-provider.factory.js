import { env } from '../config/env.js';
import { LocationError } from '../errors/location-error.js';
import { NominatimLocationClient } from './nominatim-location.client.js';
const mockLocationForIndia = {
    city: 'Indore',
    district: 'Indore',
    state: 'Madhya Pradesh',
    country: 'India',
    displayName: 'Indore, Madhya Pradesh, India',
    latitude: 22.7196,
    longitude: 75.8577,
    provider: 'mock',
};
class MockLocationProvider {
    reverseGeocode(input) {
        if (input.latitude < -90 ||
            input.latitude > 90 ||
            input.longitude < -180 ||
            input.longitude > 180) {
            throw new LocationError('LOCATION_INVALID');
        }
        return Promise.resolve({
            ...mockLocationForIndia,
            latitude: input.latitude,
            longitude: input.longitude,
        });
    }
}
export const createLocationProvider = () => env.location.provider === 'mock'
    ? new MockLocationProvider()
    : new NominatimLocationClient();
//# sourceMappingURL=location-provider.factory.js.map