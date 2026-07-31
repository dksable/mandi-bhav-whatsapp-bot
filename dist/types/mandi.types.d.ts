export type MandiQuery = {
    commodity?: string | undefined;
    market?: string | undefined;
    state?: string | undefined;
    district?: string | undefined;
    variety?: string | undefined;
    grade?: string | undefined;
    limit: number;
    offset: number;
};
export type MandiSearchFilters = {
    commodity?: string | undefined;
    market?: string | undefined;
    state?: string | undefined;
    district?: string | undefined;
    variety?: string | undefined;
    grade?: string | undefined;
};
export type MandiPrice = {
    state: string;
    district: string;
    market: string;
    commodity: string;
    variety: string | null;
    grade: string | null;
    arrivalDate: string;
    minimumPrice: number;
    maximumPrice: number;
    modalPrice: number;
    unit: 'INR_PER_QUINTAL';
    source: 'DATA_GOV_IN';
};
export type CacheStatus = 'HIT' | 'MISS' | 'STALE' | 'BYPASS';
export type MandiPricesResult = {
    query: MandiSearchFilters;
    count: number;
    prices: MandiPrice[];
    limit: number;
    offset: number;
    cache: CacheStatus;
    fetchedAt: string;
};
export type GovernmentMandiPrice = {
    commodity: string;
    variety: string | null;
    market: string;
    district: string;
    state: string;
    price: {
        min: number;
        max: number;
        modal: number;
    };
    arrivalDate: string;
    grade: string | null;
};
export type GovernmentMandiPricesResult = {
    query: MandiSearchFilters;
    count: number;
    prices: GovernmentMandiPrice[];
    limit: number;
    offset: number;
    cache: CacheStatus;
    fetchedAt: string;
};
