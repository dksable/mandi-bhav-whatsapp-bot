import type { AmbiguityReplyInput, NoDataReplyInput } from '../types/whatsapp-presentation.types.js';
export declare const formatPresentationNoData: (input: NoDataReplyInput) => string;
export declare const formatPresentationMissingCommodity: (language: NoDataReplyInput["language"]) => string;
export declare const formatPresentationMissingLocation: (language: NoDataReplyInput["language"]) => string;
export declare const formatPresentationAmbiguity: (input: AmbiguityReplyInput) => string;
