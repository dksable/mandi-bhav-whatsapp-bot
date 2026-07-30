import type { MessageLanguage } from '../../../types/message.types.js';
import type { SearchEntityType, SmartSearchMatch } from '../types/smart-search.types.js';
export declare const formatAutoCorrection: (input: string, match: SmartSearchMatch) => string;
export declare const formatAmbiguousEntity: (entityType: SearchEntityType, candidates: SmartSearchMatch[], _language: MessageLanguage) => string;
export declare const formatUnsupportedEntity: (entityType: SearchEntityType, input: string) => string;
export declare const formatDidYouMean: (candidate: SmartSearchMatch) => string;
export declare const formatInvalidSelection: () => string;
export declare const formatClarificationExpired: () => string;
