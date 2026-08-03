import type { CacheStatus, MandiDataMetadata, MandiFallbackLevel, MandiFreshness } from '../../../types/mandi.types.js';
import type { MessageLanguage } from '../../../types/message.types.js';
export type WhatsAppPresentationLanguage = MessageLanguage.HINDI | MessageLanguage.HINGLISH | MessageLanguage.ENGLISH;
export type FreshnessState = MandiFreshness;
export type NormalizedMandiReplyPrice = {
    commodity: string;
    variety: string | null;
    market: string;
    district: string | null;
    state: string | null;
    price: {
        min: number | null;
        max: number | null;
        modal: number | null;
    };
    arrivalDate: string | null;
    grade: string | null;
};
export type MandiReplyInput = {
    language: WhatsAppPresentationLanguage;
    commodity: string;
    queryLocation: string | null;
    results: NormalizedMandiReplyPrice[];
    totalCount: number;
    source: 'data.gov.in';
    cacheStatus?: CacheStatus | undefined;
    data?: MandiDataMetadata | undefined;
    fallbackLevel?: MandiFallbackLevel | undefined;
    requestedMarket?: string | null | undefined;
    requestedDistrict?: string | null | undefined;
    requestedState?: string | null | undefined;
};
export type NoDataReplyInput = {
    language: WhatsAppPresentationLanguage;
    commodity: string | null;
    location: string | null;
};
export type AmbiguityReplyInput = {
    language: WhatsAppPresentationLanguage;
    type: 'COMMODITY' | 'LOCATION';
    candidates: string[];
};
