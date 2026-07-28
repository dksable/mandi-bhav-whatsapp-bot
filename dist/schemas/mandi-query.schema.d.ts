import { z } from 'zod';
export declare const mandiQuerySchema: z.ZodObject<{
    commodity: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    market: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    state: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    district: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    variety: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    grade: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    limit: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    offset: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
}, z.core.$strict>;
export type MandiQueryInput = z.infer<typeof mandiQuerySchema>;
export declare const mandiLatestQuerySchema: z.ZodObject<{
    limit: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    offset: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
}, z.core.$strict>;
export declare const mandiSearchQuerySchema: z.ZodObject<{
    limit: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    offset: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    commodity: z.ZodPreprocess<z.ZodString>;
    state: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    district: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
    market: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
}, z.core.$strict>;
export declare const mandiMarketQuerySchema: z.ZodObject<{
    limit: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    offset: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    market: z.ZodPreprocess<z.ZodString>;
    state: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
}, z.core.$strict>;
export declare const mandiDistrictQuerySchema: z.ZodObject<{
    limit: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    offset: z.ZodPreprocess<z.ZodDefault<z.ZodCoercedNumber<unknown>>>;
    district: z.ZodPreprocess<z.ZodString>;
    state: z.ZodPreprocess<z.ZodOptional<z.ZodString>>;
}, z.core.$strict>;
export type MandiLatestQueryInput = z.infer<typeof mandiLatestQuerySchema>;
export type MandiSearchQueryInput = z.infer<typeof mandiSearchQuerySchema>;
export type MandiMarketQueryInput = z.infer<typeof mandiMarketQuerySchema>;
export type MandiDistrictQueryInput = z.infer<typeof mandiDistrictQuerySchema>;
