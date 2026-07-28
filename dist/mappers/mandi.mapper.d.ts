import type { DataGovRecord } from '../schemas/dataGov-response.schema.js';
import type { MandiPrice } from '../types/mandi.types.js';
export declare const mapDataGovRecordToMandiPrice: (record: DataGovRecord) => MandiPrice | null;
