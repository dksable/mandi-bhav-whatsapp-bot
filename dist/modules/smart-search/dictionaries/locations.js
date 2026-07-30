import { LOCATION_CATALOGUE } from '../../../data/location-aliases.js';
import { searchTextNormalizer } from '../normalizers/search-text-normalizer.js';
const stateAliases = {
    'Madhya Pradesh': ['mp', 'm p', 'madhya pradesh', 'मध्य प्रदेश'],
    Maharashtra: ['mh', 'maharashtra', 'महाराष्ट्र'],
    'Uttar Pradesh': ['up', 'u p', 'uttar pradesh', 'उत्तर प्रदेश'],
    'Himachal Pradesh': ['hp', 'h p', 'himachal pradesh', 'हिमाचल प्रदेश'],
    Rajasthan: ['rj', 'rajasthan', 'राजस्थान'],
    Delhi: ['delhi', 'new delhi', 'दिल्ली'],
    Gujarat: ['gj', 'gujarat', 'गुजरात'],
};
const typoAliases = {
    Indore: ['indoor', 'indor'],
    Lasalgaon: ['lasal gaon', 'lasalganv', 'lasal ganv', 'lasalgoan'],
    Nashik: ['nasik'],
};
const locationType = (type) => type === 'MARKET' ||
    type === 'DISTRICT' ||
    type === 'CITY' ||
    type === 'STATE'
    ? type
    : 'CITY';
const toEntity = (location, index) => ({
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
    hindiAliases: location.aliases.filter((alias) => /[\u0900-\u097F]/u.test(alias)),
    phoneticAliases: typoAliases[location.canonicalName] ?? [],
    commonTypos: typoAliases[location.canonicalName] ?? [],
    active: true,
    latitude: location.latitude,
    longitude: location.longitude,
});
const extraStateEntities = Object.entries(stateAliases)
    .filter(([state]) => !LOCATION_CATALOGUE.some((location) => location.type === 'STATE' && location.canonicalName === state))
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
export const SMART_LOCATION_ENTITIES = [
    ...LOCATION_CATALOGUE.map(toEntity),
    ...extraStateEntities,
];
export const locationEntitiesByType = (type) => SMART_LOCATION_ENTITIES.filter((entity) => entity.type === type);
//# sourceMappingURL=locations.js.map