import { describe, expect, it, vi } from 'vitest';
import { SearchClarificationService } from '../../src/modules/smart-search/services/search-clarification.service.js';
import type { SmartSearchMatch } from '../../src/modules/smart-search/types/smart-search.types.js';

const makeMatch = (canonicalName: string): SmartSearchMatch => ({
  entity: {
    id: canonicalName.toLowerCase().replace(/\s+/g, '-'),
    type: 'COMMODITY',
    canonicalName,
    normalizedName: canonicalName.toLowerCase(),
    governmentApiValue: canonicalName,
    state: null,
    district: null,
    aliases: [],
    hindiAliases: [],
    phoneticAliases: [],
    commonTypos: [],
    active: true,
  },
  score: 0.8,
  matchType: 'FUZZY',
  matchedInput: canonicalName,
  matchedAlias: canonicalName,
});

describe('SearchClarificationService', () => {
  it('stores pending candidates and resolves ordinal replies', () => {
    const service = new SearchClarificationService();
    const candidates = [makeMatch('Gram'), makeMatch('Green Gram')];

    service.savePending('conversation-1', 'COMMODITY', candidates);

    expect(service.resolveSelection('conversation-1', '2')).toBe(candidates[1]);
    expect(service.resolveSelection('conversation-1', '1')).toBeNull();
  });

  it('supports Hindi and Hinglish ordinal selections', () => {
    const service = new SearchClarificationService();
    const candidates = [makeMatch('Wheat'), makeMatch('Onion')];

    service.savePending('conversation-2', 'COMMODITY', candidates);

    expect(service.resolveSelection('conversation-2', 'pehla')).toBe(
      candidates[0],
    );
  });

  it('keeps pending clarification for invalid selections', () => {
    const service = new SearchClarificationService();
    const candidates = [makeMatch('Gram'), makeMatch('Green Gram')];

    service.savePending('conversation-3', 'COMMODITY', candidates);

    expect(service.resolveSelection('conversation-3', 'chana')).toBeNull();
    expect(service.resolveSelection('conversation-3', 'first')).toBe(
      candidates[0],
    );
  });

  it('expires stale pending clarifications', () => {
    vi.useFakeTimers();
    const service = new SearchClarificationService();
    const candidates = [makeMatch('Gram')];

    service.savePending('conversation-4', 'COMMODITY', candidates);
    vi.advanceTimersByTime(601_000);

    expect(service.resolveSelection('conversation-4', '1')).toBeNull();

    vi.useRealTimers();
  });
});
