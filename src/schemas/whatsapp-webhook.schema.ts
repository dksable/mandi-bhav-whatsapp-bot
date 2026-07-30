import { z } from 'zod';

const whatsappTextSchema = z
  .object({
    body: z.string().optional(),
  })
  .passthrough();

const whatsappAudioSchema = z
  .object({
    id: z.string().trim().optional(),
    mime_type: z.string().trim().optional(),
    sha256: z.string().trim().optional(),
    voice: z.boolean().optional(),
  })
  .passthrough();

export const whatsappMessageSchema = z
  .object({
    from: z.string().trim().min(1),
    id: z.string().trim().min(1),
    timestamp: z.string().trim().min(1),
    type: z.string().trim().min(1),
    text: whatsappTextSchema.optional(),
    audio: whatsappAudioSchema.optional(),
  })
  .passthrough();

export const whatsappStatusSchema = z
  .object({
    id: z.string().trim().min(1),
    status: z.string().trim().min(1),
    timestamp: z.string().trim().min(1),
    recipient_id: z.string().trim().optional(),
    errors: z
      .array(
        z
          .object({
            code: z.union([z.string(), z.number()]).optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

const webhookValueSchema = z
  .object({
    metadata: z
      .object({
        phone_number_id: z.string().trim().optional(),
      })
      .passthrough()
      .optional(),
    contacts: z.array(z.unknown()).optional(),
    messages: z.array(whatsappMessageSchema).optional(),
    statuses: z.array(whatsappStatusSchema).optional(),
  })
  .passthrough();

const webhookChangeSchema = z
  .object({
    value: webhookValueSchema.optional(),
    field: z.string().optional(),
  })
  .passthrough();

const webhookEntrySchema = z
  .object({
    id: z.string().optional(),
    changes: z.array(webhookChangeSchema).optional(),
  })
  .passthrough();

export const whatsappWebhookSchema = z
  .object({
    object: z.string().optional(),
    entry: z.array(webhookEntrySchema).optional(),
  })
  .passthrough();

export type WhatsAppWebhookPayload = z.infer<typeof whatsappWebhookSchema>;
