import { z } from 'zod';
export declare const dataGovRecordSchema: z.ZodRecord<z.ZodString, z.ZodUnknown>;
export declare const dataGovResponseSchema: z.ZodObject<{
    records: z.ZodDefault<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
}, z.core.$loose>;
export type DataGovRecord = z.infer<typeof dataGovRecordSchema>;
export type DataGovResponse = z.infer<typeof dataGovResponseSchema>;
