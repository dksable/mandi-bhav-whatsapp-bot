import { type AxiosInstance } from 'axios';
import { type DataGovResponse } from '../schemas/dataGov-response.schema.js';
import type { MandiQuery } from '../types/mandi.types.js';
type DataGovClientOptions = {
    requestId: string;
    query: MandiQuery;
};
export declare class DataGovClient {
    private readonly httpClient;
    constructor(httpClient?: AxiosInstance);
    fetchMandiPrices(options: DataGovClientOptions): Promise<DataGovResponse>;
    private buildParams;
    private buildLoggableRequestUrl;
}
export {};
