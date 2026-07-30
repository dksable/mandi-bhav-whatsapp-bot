import { z } from 'zod';

export const locationResolveBodySchema = z
  .object({
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
  })
  .strict();

export type LocationResolveBody = z.infer<typeof locationResolveBodySchema>;
