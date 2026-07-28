import type { ExternalServiceFailureCategory } from '../errors/external-service-error.js';
import type { MessageLanguage } from '../types/message.types.js';
export declare const formatExternalServiceErrorResponse: (language: MessageLanguage, category: ExternalServiceFailureCategory | "GENERIC") => string;
