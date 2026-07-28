import { AppError } from './app-error.js';
export type ExternalServiceFailureCategory = 'AUTHENTICATION' | 'TIMEOUT' | 'UNAVAILABLE' | 'BAD_GATEWAY';
export declare class ExternalServiceError extends AppError {
    readonly category: ExternalServiceFailureCategory;
    constructor(category: ExternalServiceFailureCategory);
}
