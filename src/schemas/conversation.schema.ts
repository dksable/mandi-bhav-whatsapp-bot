import { z } from 'zod';
import { MessageLanguage } from '../types/message.types.js';

const messageSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z
    .string({ error: 'Message is required' })
    .min(2, 'Message must be at least 2 characters')
    .max(300, 'Message must be at most 300 characters'),
);

export const conversationRespondRequestSchema = z
  .object({
    message: messageSchema,
    limit: z.coerce.number().int().min(1).max(100).default(3),
  })
  .strict();

export const conversationPreviewRequestSchema = z
  .object({
    type: z.enum(['SINGLE_PRICE']),
    language: z.enum(MessageLanguage),
    sample: z.object({
      commodity: z.string().trim().min(1),
      market: z.string().trim().min(1),
      arrivalDate: z.string().trim().min(1),
      minimumPrice: z.number(),
      maximumPrice: z.number(),
      modalPrice: z.number(),
    }),
  })
  .strict();

export type ConversationRespondRequest = z.infer<
  typeof conversationRespondRequestSchema
>;
