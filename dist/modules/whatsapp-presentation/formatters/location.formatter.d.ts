import type { NormalizedMandiReplyPrice } from '../types/whatsapp-presentation.types.js';
export declare const formatMarketHeading: (market: string, marketSuffix: string) => string;
export declare const formatLocationLine: (price: Pick<NormalizedMandiReplyPrice, "market" | "district" | "state">) => string | null;
