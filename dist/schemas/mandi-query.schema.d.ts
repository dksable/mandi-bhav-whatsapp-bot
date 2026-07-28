import { z } from 'zod';
export declare const mandiQuerySchema: z.ZodObject<{
    commodity: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    market: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    state: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    district: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    limit: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    offset: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
}, z.core.$strict>;
export type MandiQueryInput = z.infer<typeof mandiQuerySchema>;
