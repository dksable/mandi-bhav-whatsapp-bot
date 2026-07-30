import { MessageLanguage } from '../types/message.types.js';
import type { ResolvedLocationCandidate } from '../types/location.types.js';
export declare const formatLocationSaved: (location: ResolvedLocationCandidate, language: MessageLanguage) => string;
export declare const formatLocationCleared: (language: MessageLanguage) => string;
export declare const formatAmbiguousLocation: (candidates: ResolvedLocationCandidate[], language: MessageLanguage) => string;
export declare const formatLocationReceived: (location: ResolvedLocationCandidate, nearbyMarkets: string[], language: MessageLanguage) => string;
export declare const formatLocationNotFound: (language: MessageLanguage) => string;
