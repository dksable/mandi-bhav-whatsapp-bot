import type { MandiDataMetadata, MandiPrice, MandiPricesResult, MandiQuery } from '../types/mandi.types.js';
type ServiceOptions = {
    requestId: string;
};
type DataGovPriceClient = {
    fetchMandiPrices(options: {
        requestId: string;
        query: MandiQuery;
    }): Promise<{
        records: Array<Record<string, unknown>>;
    }>;
};
export declare const buildMandiDataMetadata: (prices: MandiPrice[]) => MandiDataMetadata;
export declare class MandiService {
    private readonly dataGovClient;
    constructor(dataGovClient?: DataGovPriceClient);
    getMandiPrices(query: MandiQuery, options: ServiceOptions): Promise<MandiPricesResult>;
    private fetchAndNormalizeMandiPrices;
}
export declare const clearMandiPriceCache: () => void;
export {};
