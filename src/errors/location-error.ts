export type LocationErrorCategory =
  | 'LOCATION_INVALID'
  | 'LOCATION_NOT_FOUND'
  | 'LOCATION_AMBIGUOUS'
  | 'LOCATION_PROVIDER_TIMEOUT'
  | 'LOCATION_PROVIDER_UNAVAILABLE'
  | 'NO_NEARBY_MANDI'
  | 'CONTEXT_EXPIRED'
  | 'CONTEXT_CAPACITY_EXCEEDED';

const messageByCategory: Record<LocationErrorCategory, string> = {
  LOCATION_INVALID: 'Location is invalid',
  LOCATION_NOT_FOUND: 'Location could not be resolved',
  LOCATION_AMBIGUOUS: 'Location is ambiguous',
  LOCATION_PROVIDER_TIMEOUT: 'Location provider timed out',
  LOCATION_PROVIDER_UNAVAILABLE: 'Location provider is temporarily unavailable',
  NO_NEARBY_MANDI: 'No nearby supported mandi found',
  CONTEXT_EXPIRED: 'Conversation context expired',
  CONTEXT_CAPACITY_EXCEEDED: 'Conversation context capacity exceeded',
};

export class LocationError extends Error {
  public constructor(public readonly category: LocationErrorCategory) {
    super(messageByCategory[category]);
  }
}
