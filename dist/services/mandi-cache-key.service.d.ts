import type { MandiQuery } from '../types/mandi.types.js';
export type MandiCacheCategory = 'latest' | 'commodity' | 'market' | 'district' | 'reference';
export type MandiCacheKeyInput = MandiQuery & {
    category?: MandiCacheCategory | undefined;
};
export type MandiFallbackIndexLevel = 'exact' | 'district' | 'state';
export declare const canonicalMandiCommodity: (value: string | undefined) => string | null;
export declare const canonicalMandiLocation: (value: string | undefined, type?: "MARKET" | "DISTRICT" | "STATE") => string | null;
export declare const getMandiCacheCategory: (query: MandiQuery) => MandiCacheCategory;
export declare const buildMandiCacheKey: (input: MandiCacheKeyInput) => string;
export declare const buildMandiCachePrefix: (category: MandiCacheCategory, filters?: Partial<MandiQuery>) => string;
export declare const describeMandiCacheKey: (query: MandiQuery) => Record<string, string | number | null>;
export declare const buildMandiFallbackIndexKey: (level: MandiFallbackIndexLevel, query: Partial<MandiQuery>) => string;
