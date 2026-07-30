import { describe, expect, it } from 'vitest';
import { locationMatcherService } from '../../src/modules/smart-search/services/location-matcher.service.js';

describe('LocationMatcherService', () => {
  it.each([
    ['Indore', 'Indore'],
    ['Indoor mandi', 'Indore'],
    ['Indor', 'Indore'],
    ['इंदौर', 'Indore'],
    ['Lasalgaon', 'Lasalgaon'],
    ['Lasal gaon', 'Lasalgaon'],
    ['Lasal ganv', 'Lasalgaon'],
  ])('resolves market %s to %s', (input, canonicalName) => {
    const result = locationMatcherService.matchMarket(input);

    expect(result.status).toBe('RESOLVED');
    expect(result.selected?.entity.canonicalName).toBe(canonicalName);
  });

  it('resolves Nashik district from jila wording', () => {
    const result = locationMatcherService.matchDistrict('Nashik jila');

    expect(result.status).toBe('RESOLVED');
    expect(result.selected?.entity.canonicalName).toBe('Nashik');
  });

  it.each([
    ['MP', 'Madhya Pradesh'],
    ['UP', 'Uttar Pradesh'],
    ['uttar pradesh', 'Uttar Pradesh'],
  ])('resolves state alias %s', (input, state) => {
    const result = locationMatcherService.matchState(input);

    expect(result.status).toBe('RESOLVED');
    expect(result.selected?.entity.canonicalName).toBe(state);
  });

  it('returns ambiguity for Rampur districts', () => {
    const result = locationMatcherService.matchDistrict('Rampur');

    expect(result.status).toBe('AMBIGUOUS');
    expect(
      result.candidates.map((candidate) => candidate.entity.state),
    ).toEqual(expect.arrayContaining(['Uttar Pradesh', 'Himachal Pradesh']));
  });

  it('returns not found for unknown location', () => {
    expect(locationMatcherService.matchMarket('Unknownabad').status).toBe(
      'NOT_FOUND',
    );
  });
});
