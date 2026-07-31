import type { MandiQuery } from '../types/mandi.types.js';
export type MandiCacheCategory = 'latest' | 'commodity' | 'market' | 'district' | 'reference';
export type MandiCacheKeyInput = MandiQuery & {
    category?: MandiCacheCategory | undefined;
};
export declare const getMandiCacheCategory: (query: MandiQuery) => MandiCacheCategory;
export declare const buildMandiCacheKey: (input: MandiCacheKeyInput) => string;
export declare const buildMandiCachePrefix: (category: MandiCacheCategory, filters?: Partial<MandiQuery>) => string;
export declare const describeMandiCacheKey: (query: MandiQuery) => Record<string, string | number | null>;
