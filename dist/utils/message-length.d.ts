export declare const DEFAULT_MAX_RECORDS_SHOWN = 3;
export declare const HARD_MAX_RECORDS_SHOWN = 5;
export declare const MAX_REPLY_LENGTH = 1500;
export declare const clampRecordsToShow: (requestedLimit: number) => number;
export declare const enforceReplyLength: (sections: string[], maxLength?: number) => string;
