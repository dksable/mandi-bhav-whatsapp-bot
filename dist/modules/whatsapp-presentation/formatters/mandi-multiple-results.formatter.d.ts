import type { MandiReplyInput, NormalizedMandiReplyPrice } from '../types/whatsapp-presentation.types.js';
export declare const formatMultipleMandiReply: (input: MandiReplyInput) => {
    message: string;
    shownResults: NormalizedMandiReplyPrice[];
};
