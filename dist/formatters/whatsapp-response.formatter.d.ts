import type { CacheStatus, MandiPrice } from '../types/mandi.types.js';
import type { MandiDataMetadata } from '../types/mandi.types.js';
import { type ParsedMessage } from '../types/message.types.js';
import { type FormattedConversationResponse } from '../types/conversation.types.js';
type FormatPriceResultOptions = {
    parsedMessage: ParsedMessage;
    prices: MandiPrice[];
    requestedLimit: number;
    cacheStatus?: CacheStatus | undefined;
    data?: MandiDataMetadata | undefined;
};
export type FormatterMetadata = {
    staleDataWarningAdded: boolean;
    recordsFormatted: number;
    formatterSelected: 'BETTER_REPLY_UI' | 'LEGACY';
};
export declare const formatGuidanceConversation: (parsedMessage: ParsedMessage) => FormattedConversationResponse;
export declare const formatClarificationConversation: (parsedMessage: ParsedMessage) => FormattedConversationResponse;
export declare const formatMandiPriceConversation: (options: FormatPriceResultOptions) => {
    formatted: FormattedConversationResponse;
    metadata: FormatterMetadata;
};
export {};
