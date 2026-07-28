import type { MandiPrice } from '../types/mandi.types.js';
import { MessageLanguage, type ParsedMessage } from '../types/message.types.js';
import { ConversationStatus } from '../types/conversation.types.js';
export declare const getCommodityDisplayName: (commodity: string, language: MessageLanguage) => string;
export declare const getLocationDisplayName: (location: string, language: MessageLanguage) => string;
export declare const shouldUseSingleResultFormat: (prices: MandiPrice[], parsedQuery: ParsedMessage) => boolean;
export declare const formatSingleMandiPrice: (price: MandiPrice, parsedQuery: ParsedMessage) => {
    replyText: string;
    staleDataWarningAdded: boolean;
};
export declare const formatMultipleMandiPrices: (prices: MandiPrice[], parsedQuery: ParsedMessage, requestedLimit: number) => {
    replyText: string;
    shownPrices: MandiPrice[];
    staleDataWarningAdded: boolean;
};
export declare const formatNoDataResponse: (parsedQuery: ParsedMessage) => string;
export declare const getPriceConversationStatus: (prices: MandiPrice[], parsedQuery: ParsedMessage) => ConversationStatus;
