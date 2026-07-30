import { z } from 'zod';
export declare const locationResolveBodySchema: z.ZodObject<{
    latitude: z.ZodCoercedNumber<unknown>;
    longitude: z.ZodCoercedNumber<unknown>;
}, z.core.$strict>;
export type LocationResolveBody = z.infer<typeof locationResolveBodySchema>;
