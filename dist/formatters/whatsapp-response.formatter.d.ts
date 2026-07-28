import type { MandiPrice } from '../types/mandi.types.js';
import { type ParsedMessage } from '../types/message.types.js';
import { type FormattedConversationResponse } from '../types/conversation.types.js';
type FormatPriceResultOptions = {
    parsedMessage: ParsedMessage;
    prices: MandiPrice[];
    requestedLimit: number;
};
export type FormatterMetadata = {
    staleDataWarningAdded: boolean;
    recordsFormatted: number;
};
export declare const formatGuidanceConversation: (parsedMessage: ParsedMessage) => FormattedConversationResponse;
export declare const formatClarificationConversation: (parsedMessage: ParsedMessage) => FormattedConversationResponse;
export declare const formatMandiPriceConversation: (options: FormatPriceResultOptions) => {
    formatted: FormattedConversationResponse;
    metadata: FormatterMetadata;
};
export {};
