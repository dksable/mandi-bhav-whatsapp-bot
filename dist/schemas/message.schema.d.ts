import { z } from 'zod';
export declare const parseMessageRequestSchema: z.ZodObject<{
    message: z.ZodPreprocess<z.ZodString>;
}, z.core.$strict>;
export declare const searchMessageRequestSchema: z.ZodObject<{
    message: z.ZodPreprocess<z.ZodString>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strict>;
export type ParseMessageRequest = z.infer<typeof parseMessageRequestSchema>;
export type SearchMessageRequest = z.infer<typeof searchMessageRequestSchema>;
