import { z } from 'zod';
export declare const whatsappMessageSchema: z.ZodObject<{
    from: z.ZodString;
    id: z.ZodString;
    timestamp: z.ZodString;
    type: z.ZodString;
    text: z.ZodOptional<z.ZodObject<{
        body: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
    audio: z.ZodOptional<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        mime_type: z.ZodOptional<z.ZodString>;
        sha256: z.ZodOptional<z.ZodString>;
        voice: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$loose>>;
    location: z.ZodOptional<z.ZodObject<{
        latitude: z.ZodNumber;
        longitude: z.ZodNumber;
        name: z.ZodOptional<z.ZodString>;
        address: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
}, z.core.$loose>;
export declare const whatsappStatusSchema: z.ZodObject<{
    id: z.ZodString;
    status: z.ZodString;
    timestamp: z.ZodString;
    recipient_id: z.ZodOptional<z.ZodString>;
    errors: z.ZodOptional<z.ZodArray<z.ZodObject<{
        code: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>;
    }, z.core.$loose>>>;
}, z.core.$loose>;
export declare const whatsappWebhookSchema: z.ZodObject<{
    object: z.ZodOptional<z.ZodString>;
    entry: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        changes: z.ZodOptional<z.ZodArray<z.ZodObject<{
            value: z.ZodOptional<z.ZodObject<{
                metadata: z.ZodOptional<z.ZodObject<{
                    phone_number_id: z.ZodOptional<z.ZodString>;
                }, z.core.$loose>>;
                contacts: z.ZodOptional<z.ZodArray<z.ZodUnknown>>;
                messages: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    from: z.ZodString;
                    id: z.ZodString;
                    timestamp: z.ZodString;
                    type: z.ZodString;
                    text: z.ZodOptional<z.ZodObject<{
                        body: z.ZodOptional<z.ZodString>;
                    }, z.core.$loose>>;
                    audio: z.ZodOptional<z.ZodObject<{
                        id: z.ZodOptional<z.ZodString>;
                        mime_type: z.ZodOptional<z.ZodString>;
                        sha256: z.ZodOptional<z.ZodString>;
                        voice: z.ZodOptional<z.ZodBoolean>;
                    }, z.core.$loose>>;
                    location: z.ZodOptional<z.ZodObject<{
                        latitude: z.ZodNumber;
                        longitude: z.ZodNumber;
                        name: z.ZodOptional<z.ZodString>;
                        address: z.ZodOptional<z.ZodString>;
                    }, z.core.$loose>>;
                }, z.core.$loose>>>;
                statuses: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    id: z.ZodString;
                    status: z.ZodString;
                    timestamp: z.ZodString;
                    recipient_id: z.ZodOptional<z.ZodString>;
                    errors: z.ZodOptional<z.ZodArray<z.ZodObject<{
                        code: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>;
                    }, z.core.$loose>>>;
                }, z.core.$loose>>>;
            }, z.core.$loose>>;
            field: z.ZodOptional<z.ZodString>;
        }, z.core.$loose>>>;
    }, z.core.$loose>>>;
}, z.core.$loose>;
export type WhatsAppWebhookPayload = z.infer<typeof whatsappWebhookSchema>;
