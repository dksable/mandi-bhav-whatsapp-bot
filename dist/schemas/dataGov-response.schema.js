import { z } from 'zod';
export const dataGovRecordSchema = z.record(z.string(), z.unknown());
export const dataGovResponseSchema = z
    .object({
    records: z.array(dataGovRecordSchema).default([]),
})
    .passthrough();
//# sourceMappingURL=dataGov-response.schema.js.map