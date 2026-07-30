import { describe, expect, it } from 'vitest';
import { DictionaryValidationService } from '../../src/modules/smart-search/services/dictionary-validation.service.js';
import type { CanonicalSearchEntity } from '../../src/modules/smart-search/types/smart-search.types.js';

const makeEntity = (
  overrides: Partial<CanonicalSearchEntity>,
): CanonicalSearchEntity => ({
  id: 'commodity-wheat',
  type: 'COMMODITY',
  canonicalName: 'Wheat',
  normalizedName: 'wheat',
  governmentApiValue: 'Wheat',
  state: null,
  district: null,
  aliases: ['gehu'],
  hindiAliases: [],
  phoneticAliases: [],
  commonTypos: [],
  active: true,
  ...overrides,
});

describe('DictionaryValidationService', () => {
  it('accepts same-type duplicate aliases so ambiguous farmer terms can be clarified', () => {
    const service = new DictionaryValidationService();
    const issues = service.validate([
      makeEntity({
        id: 'commodity-gram',
        canonicalName: 'Gram',
        aliases: ['chana'],
      }),
      makeEntity({
        id: 'commodity-green-gram',
        canonicalName: 'Green Gram',
        governmentApiValue: 'Green Gram',
        aliases: ['chana'],
      }),
    ]);

    expect(issues).toEqual([]);
  });

  it('detects structural dictionary issues', () => {
    const service = new DictionaryValidationService();
    const issues = service.validate([
      makeEntity({ id: 'duplicate-id' }),
      makeEntity({ id: 'duplicate-id', canonicalName: '' }),
      makeEntity({
        id: 'market-indore',
        type: 'MARKET',
        canonicalName: 'Indore',
        governmentApiValue: '',
        aliases: ['gehu'],
        state: null,
      }),
    ]);

    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining([
        'DUPLICATE_ID',
        'EMPTY_CANONICAL_NAME',
        'MISSING_GOVERNMENT_VALUE',
        'DUPLICATE_ALIAS',
        'INVALID_LOCATION_HIERARCHY',
      ]),
    );
  });
});
