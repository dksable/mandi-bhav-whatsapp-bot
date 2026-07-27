import { z } from 'zod';

export const whatsappSendTextPayloadSchema = z
  .object({
    messaging_product: z.literal('whatsapp'),
    recipient_type: z.literal('individual'),
    to: z.string().regex(/^\d{8,15}$/),
    type: z.literal('text'),
    text: z.object({
      preview_url: z.literal(false),
      body: z.string().trim().min(1).max(4096),
    }),
    context: z
      .object({
        message_id: z.string().trim().min(1),
      })
      .optional(),
  })
  .strict();

export type WhatsAppSendTextPayload = z.infer<
  typeof whatsappSendTextPayloadSchema
>;
