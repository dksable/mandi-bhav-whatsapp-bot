import { describe, expect, it } from 'vitest';
import {
  haversineDistanceKm,
  NearestMandiService,
} from '../../src/services/nearest-mandi.service.js';

describe('NearestMandiService', () => {
  it('calculates zero distance for the same coordinates', () => {
    const distance = haversineDistanceKm(
      { latitude: 22.7196, longitude: 75.8577 },
      { latitude: 22.7196, longitude: 75.8577 },
    );

    expect(distance).toBe(0);
  });

  it('finds Indore as the nearest mandi for Indore coordinates', () => {
    const service = new NearestMandiService();
    const mandis = service.findNearestMandis({
      latitude: 22.7196,
      longitude: 75.8577,
    });

    expect(mandis[0]).toMatchObject({
      market: 'Indore',
      district: 'Indore',
      state: 'Madhya Pradesh',
    });
  });
});
