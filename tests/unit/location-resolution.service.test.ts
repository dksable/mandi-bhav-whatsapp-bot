import { describe, expect, it } from 'vitest';
import { LocationResolutionService } from '../../src/services/location-resolution.service.js';

describe('LocationResolutionService', () => {
  const service = new LocationResolutionService();

  it('resolves pilot market aliases from Hindi and Hinglish text', () => {
    const result = service.resolveTextLocation('इंदौर मंडी में भाव');

    expect(result.status).toBe('RESOLVED');
    expect(result.selected).toMatchObject({
      market: 'Indore',
      district: 'Indore',
      state: 'Madhya Pradesh',
    });
  });

  it('returns ambiguity candidates for duplicate place names', () => {
    const result = service.resolveTextLocation('Rampur mandi ka bhav');

    expect(result.status).toBe('AMBIGUOUS');
    expect(result.candidates.map((candidate) => candidate.state)).toEqual(
      expect.arrayContaining(['Uttar Pradesh', 'Himachal Pradesh']),
    );
  });

  it('resolves ambiguity when the user provides a state', () => {
    const ambiguous = service.resolveTextLocation('Rampur mandi ka bhav');
    const resolved = service.resolveCandidateWithText(
      ambiguous.candidates,
      'Uttar Pradesh',
    );

    expect(resolved.status).toBe('RESOLVED');
    expect(resolved.selected?.state).toBe('Uttar Pradesh');
  });
});
