import type { CacheStatus, MandiDataMetadata, MandiPrice } from './mandi.types.js';
import type { MessageIntent, MessageLanguage, ParsedMessage } from './message.types.js';
export declare enum ConversationStatus {
    DATA_FOUND = "DATA_FOUND",
    MULTIPLE_RESULTS = "MULTIPLE_RESULTS",
    NO_DATA = "NO_DATA",
    NEEDS_CLARIFICATION = "NEEDS_CLARIFICATION",
    GUIDANCE = "GUIDANCE",
    UNSUPPORTED_INTENT = "UNSUPPORTED_INTENT",
    EXTERNAL_SERVICE_ERROR = "EXTERNAL_SERVICE_ERROR",
    INVALID_INPUT = "INVALID_INPUT"
}
export declare enum ConversationQueryState {
    COMPLETE = "COMPLETE",
    NEEDS_COMMODITY = "NEEDS_COMMODITY",
    NEEDS_LOCATION = "NEEDS_LOCATION",
    AMBIGUOUS = "AMBIGUOUS",
    UNSUPPORTED = "UNSUPPORTED"
}
export type FormattedConversationResponse = {
    status: ConversationStatus;
    language: MessageLanguage;
    intent: MessageIntent;
    replyText: string;
    parsedQuery: ParsedMessage;
    prices: MandiPrice[];
};
export type ConversationResult = FormattedConversationResponse & {
    source: 'data.gov.in' | null;
    cache: CacheStatus | null;
    data: MandiDataMetadata | null;
    generatedAt: string;
    externalApiCalled: boolean;
};
