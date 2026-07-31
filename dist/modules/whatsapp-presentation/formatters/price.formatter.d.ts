import type { WhatsAppPresentationTemplates } from '../templates/index.js';
export declare const formatWhatsAppPrice: (value: number | null | undefined) => string | null;
export declare const formatWhatsAppPriceWithUnit: (value: number | null | undefined, templates: WhatsAppPresentationTemplates) => string | null;
export declare const buildPriceLines: (price: {
    min: number | null;
    max: number | null;
    modal: number | null;
}, templates: WhatsAppPresentationTemplates, compact?: boolean) => string[];
