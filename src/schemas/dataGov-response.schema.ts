import { z } from 'zod';

export const dataGovRecordSchema = z.record(z.string(), z.unknown());

export const dataGovResponseSchema = z
  .object({
    records: z.array(dataGovRecordSchema).default([]),
  })
  .passthrough();

export type DataGovRecord = z.infer<typeof dataGovRecordSchema>;
export type DataGovResponse = z.infer<typeof dataGovResponseSchema>;
