import { z } from 'zod';

export const smartSearchQueryBodySchema = z.object({
  query: z.string().trim().min(1).max(300),
});
