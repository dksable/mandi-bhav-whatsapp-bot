import type { CanonicalLocationEntity, CanonicalSearchEntity, SearchEntityType } from '../types/smart-search.types.js';
export declare const SMART_LOCATION_ENTITIES: CanonicalLocationEntity[];
export declare const locationEntitiesByType: (type: SearchEntityType) => CanonicalSearchEntity[];
