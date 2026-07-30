import { LOCATION_CATALOGUE } from '../../../data/location-aliases.js';
import { searchTextNormalizer } from '../normalizers/search-text-normalizer.js';
import type {
  CanonicalLocationEntity,
  CanonicalSearchEntity,
  SearchEntityType,
} from '../types/smart-search.types.js';

const stateAliases: Record<string, string[]> = {
  'Madhya Pradesh': ['mp', 'm p', 'madhya pradesh', 'मध्य प्रदेश'],
  Maharashtra: ['mh', 'maharashtra', 'महाराष्ट्र'],
  'Uttar Pradesh': ['up', 'u p', 'uttar pradesh', 'उत्तर प्रदेश'],
  'Himachal Pradesh': ['hp', 'h p', 'himachal pradesh', 'हिमाचल प्रदेश'],
  Rajasthan: ['rj', 'rajasthan', 'राजस्थान'],
  Delhi: ['delhi', 'new delhi', 'दिल्ली'],
  Gujarat: ['gj', 'gujarat', 'गुजरात'],
};

const typoAliases: Record<string, string[]> = {
  Indore: ['indoor', 'indor'],
  Lasalgaon: ['lasal gaon', 'lasalganv', 'lasal ganv', 'lasalgoan'],
  Nashik: ['nasik'],
};

const locationType = (type: string): SearchEntityType =>
  type === 'MARKET' ||
  type === 'DISTRICT' ||
  type === 'CITY' ||
  type === 'STATE'
    ? type
    : 'CITY';

const toEntity = (
  location: (typeof LOCATION_CATALOGUE)[number],
  index: number,
): CanonicalLocationEntity => ({
  id: `location-${location.type.toLowerCase()}-${searchTextNormalizer
    .normalize([location.canonicalName, location.state, index].join('-'))
    .replace(/\s+/gu, '-')}`,
  type: locationType(location.type),
  canonicalName: location.canonicalName,
  normalizedName: searchTextNormalizer.normalize(location.canonicalName),
  governmentApiValue: location.canonicalName,
  state: location.state,
  district: location.district,
  aliases: [
    ...location.aliases,
    ...(stateAliases[location.canonicalName] ?? []),
  ],
  hindiAliases: location.aliases.filter((alias) =>
    /[\u0900-\u097F]/u.test(alias),
  ),
  phoneticAliases: typoAliases[location.canonicalName] ?? [],
  commonTypos: typoAliases[location.canonicalName] ?? [],
  active: true,
  latitude: location.latitude,
  longitude: location.longitude,
});

const extraStateEntities: CanonicalLocationEntity[] = Object.entries(
  stateAliases,
)
  .filter(
    ([state]) =>
      !LOCATION_CATALOGUE.some(
        (location) =>
          location.type === 'STATE' && location.canonicalName === state,
      ),
  )
  .map(([state, aliases]) => ({
    id: `location-state-${searchTextNormalizer.normalize(state).replace(/\s+/gu, '-')}`,
    type: 'STATE',
    canonicalName: state,
    normalizedName: searchTextNormalizer.normalize(state),
    governmentApiValue: state,
    state,
    district: null,
    aliases,
    hindiAliases: aliases.filter((alias) => /[\u0900-\u097F]/u.test(alias)),
    phoneticAliases: [],
    commonTypos: [],
    active: true,
    latitude: null,
    longitude: null,
  }));

export const SMART_LOCATION_ENTITIES: CanonicalLocationEntity[] = [
  ...LOCATION_CATALOGUE.map(toEntity),
  ...extraStateEntities,
];

export const locationEntitiesByType = (
  type: SearchEntityType,
): CanonicalSearchEntity[] =>
  SMART_LOCATION_ENTITIES.filter((entity) => entity.type === type);
