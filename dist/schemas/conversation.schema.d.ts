import { z } from 'zod';
import { MessageLanguage } from '../types/message.types.js';
export declare const conversationRespondRequestSchema: z.ZodObject<{
    message: z.ZodPreprocess<z.ZodString>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strict>;
export declare const conversationPreviewRequestSchema: z.ZodObject<{
    type: z.ZodEnum<{
        SINGLE_PRICE: "SINGLE_PRICE";
    }>;
    language: z.ZodEnum<typeof MessageLanguage>;
    sample: z.ZodObject<{
        commodity: z.ZodString;
        market: z.ZodString;
        arrivalDate: z.ZodString;
        minimumPrice: z.ZodNumber;
        maximumPrice: z.ZodNumber;
        modalPrice: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strict>;
export type ConversationRespondRequest = z.infer<typeof conversationRespondRequestSchema>;
