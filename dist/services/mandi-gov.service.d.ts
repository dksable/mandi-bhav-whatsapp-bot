import type { GovernmentMandiPricesResult, MandiPricesResult, MandiQuery } from '../types/mandi.types.js';
type ServiceOptions = {
    requestId: string;
};
type MandiPriceProvider = {
    getMandiPrices(query: MandiQuery, options: ServiceOptions): Promise<MandiPricesResult>;
};
export declare class MandiGovService {
    private readonly mandiService;
    constructor(mandiService?: MandiPriceProvider);
    getLatestPrices(options: ServiceOptions, limit?: number, offset?: number): Promise<GovernmentMandiPricesResult>;
    searchCommodity(commodity: string, state: string | undefined, district: string | undefined, market: string | undefined, options: ServiceOptions, limit?: number, offset?: number): Promise<GovernmentMandiPricesResult>;
    getMarketPrices(market: string, state: string | undefined, options: ServiceOptions, limit?: number, offset?: number): Promise<GovernmentMandiPricesResult>;
    getDistrictPrices(district: string, state: string | undefined, options: ServiceOptions, limit?: number, offset?: number): Promise<GovernmentMandiPricesResult>;
    private fetchGovernmentPrices;
}
export {};
