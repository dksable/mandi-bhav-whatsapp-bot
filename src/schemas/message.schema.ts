import { z } from 'zod';

const messageSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z
    .string({
      error: 'Message is required',
    })
    .min(2, 'Message must be at least 2 characters')
    .max(300, 'Message must be at most 300 characters'),
);

export const parseMessageRequestSchema = z
  .object({
    message: messageSchema,
  })
  .strict();

export const searchMessageRequestSchema = z
  .object({
    message: messageSchema,
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict();

export type ParseMessageRequest = z.infer<typeof parseMessageRequestSchema>;
export type SearchMessageRequest = z.infer<typeof searchMessageRequestSchema>;
