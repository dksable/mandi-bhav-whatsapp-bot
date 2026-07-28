import { z } from 'zod';
export declare const whatsappSendTextPayloadSchema: z.ZodObject<{
    messaging_product: z.ZodLiteral<"whatsapp">;
    recipient_type: z.ZodLiteral<"individual">;
    to: z.ZodString;
    type: z.ZodLiteral<"text">;
    text: z.ZodObject<{
        preview_url: z.ZodLiteral<false>;
        body: z.ZodString;
    }, z.core.$strip>;
    context: z.ZodOptional<z.ZodObject<{
        message_id: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strict>;
export type WhatsAppSendTextPayload = z.infer<typeof whatsappSendTextPayloadSchema>;
