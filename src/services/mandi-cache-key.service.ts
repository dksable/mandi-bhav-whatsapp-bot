import { SMART_COMMODITY_ENTITIES } from '../modules/smart-search/dictionaries/commodities.js';
import { SMART_LOCATION_ENTITIES } from '../modules/smart-search/dictionaries/locations.js';
import { searchTextNormalizer } from '../modules/smart-search/normalizers/search-text-normalizer.js';
import type { MandiQuery } from '../types/mandi.types.js';

export type MandiCacheCategory =
  'latest' | 'commodity' | 'market' | 'district' | 'reference';

export type MandiCacheKeyInput = MandiQuery & {
  category?: MandiCacheCategory | undefined;
};

type CanonicalCacheParts = {
  api: string;
  type: MandiCacheCategory;
  commodity: string | null;
  market: string | null;
  district: string | null;
  state: string | null;
  variety: string | null;
  grade: string | null;
  limit: number;
  offset: number;
  sort: string;
};

const API_VERSION = 'v1';

const normalizeToken = (value: string | undefined): string | null => {
  if (!value) {
    return null;
  }

  const normalized = searchTextNormalizer.normalize(value);
  return normalized.length > 0 ? normalized : null;
};

const canonicalCommodity = (value: string | undefined): string | null => {
  const normalized = normalizeToken(value);

  if (!normalized) {
    return null;
  }

  const match = SMART_COMMODITY_ENTITIES.find((entity) =>
    [
      entity.canonicalName,
      entity.governmentApiValue,
      ...entity.aliases,
      ...entity.hindiAliases,
      ...entity.phoneticAliases,
      ...entity.commonTypos,
    ].some((alias) => searchTextNormalizer.normalize(alias) === normalized),
  );

  return searchTextNormalizer.normalize(
    match?.governmentApiValue ?? value ?? '',
  );
};

const canonicalLocation = (
  value: string | undefined,
  type?: 'MARKET' | 'DISTRICT' | 'STATE',
): string | null => {
  const normalized = normalizeToken(value);

  if (!normalized) {
    return null;
  }

  const match = SMART_LOCATION_ENTITIES.find(
    (entity) =>
      (!type || entity.type === type) &&
      [
        entity.canonicalName,
        entity.governmentApiValue,
        ...entity.aliases,
        ...entity.hindiAliases,
        ...entity.phoneticAliases,
        ...entity.commonTypos,
      ].some((alias) => searchTextNormalizer.normalize(alias) === normalized),
  );

  return searchTextNormalizer.normalize(
    match?.governmentApiValue ?? value ?? '',
  );
};

export const getMandiCacheCategory = (
  query: MandiQuery,
): MandiCacheCategory => {
  if (!query.commodity && !query.market && !query.district && !query.state) {
    return 'latest';
  }

  if (query.market) {
    return 'market';
  }

  if (query.district) {
    return 'district';
  }

  if (query.commodity) {
    return 'commodity';
  }

  return 'latest';
};

export const buildMandiCacheKey = (input: MandiCacheKeyInput): string => {
  const category = input.category ?? getMandiCacheCategory(input);
  const parts: CanonicalCacheParts = {
    api: API_VERSION,
    type: category,
    commodity: canonicalCommodity(input.commodity),
    market: canonicalLocation(input.market, 'MARKET'),
    district: canonicalLocation(input.district, 'DISTRICT'),
    state: canonicalLocation(input.state, 'STATE'),
    variety: normalizeToken(input.variety),
    grade: normalizeToken(input.grade),
    limit: input.limit,
    offset: input.offset,
    sort: 'arrival_desc_exact_match',
  };
  const orderedFields = getOrderedFields(category);

  const suffix = orderedFields
    .map((key) => `${key}=${parts[key] ?? '-'}`)
    .join('|');

  return `mandi:${category}:${suffix}`;
};

const getOrderedFields = (
  category: MandiCacheCategory,
): Array<keyof CanonicalCacheParts> => {
  if (category === 'market') {
    return [
      'api',
      'type',
      'market',
      'state',
      'commodity',
      'district',
      'variety',
      'grade',
      'limit',
      'offset',
      'sort',
    ];
  }

  if (category === 'district') {
    return [
      'api',
      'type',
      'district',
      'state',
      'commodity',
      'market',
      'variety',
      'grade',
      'limit',
      'offset',
      'sort',
    ];
  }

  return [
    'api',
    'type',
    'commodity',
    'market',
    'district',
    'state',
    'variety',
    'grade',
    'limit',
    'offset',
    'sort',
  ];
};

export const buildMandiCachePrefix = (
  category: MandiCacheCategory,
  filters: Partial<MandiQuery> = {},
): string => {
  if (category === 'commodity' && filters.commodity) {
    return `mandi:commodity:api=${API_VERSION}|type=commodity|commodity=${canonicalCommodity(
      filters.commodity,
    )}`;
  }

  if (category === 'market' && filters.market) {
    return `mandi:market:api=${API_VERSION}|type=market|market=${canonicalLocation(
      filters.market,
      'MARKET',
    )}`;
  }

  if (category === 'district' && filters.district) {
    return `mandi:district:api=${API_VERSION}|type=district|district=${canonicalLocation(
      filters.district,
      'DISTRICT',
    )}`;
  }

  return `mandi:${category}:`;
};

export const describeMandiCacheKey = (
  query: MandiQuery,
): Record<string, string | number | null> => ({
  category: getMandiCacheCategory(query),
  commodity: canonicalCommodity(query.commodity),
  market: canonicalLocation(query.market, 'MARKET'),
  district: canonicalLocation(query.district, 'DISTRICT'),
  state: canonicalLocation(query.state, 'STATE'),
  limit: query.limit,
  offset: query.offset,
});
