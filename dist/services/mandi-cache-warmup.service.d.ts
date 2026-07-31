import { MandiGovService } from './mandi-gov.service.js';
export declare class MandiCacheWarmupService {
    private readonly mandiGovService;
    constructor(mandiGovService?: MandiGovService);
    start(): void;
    private runWarmup;
}
export declare const mandiCacheWarmupService: MandiCacheWarmupService;
