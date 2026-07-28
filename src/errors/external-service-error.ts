import { AppError } from './app-error.js';

export type ExternalServiceFailureCategory =
  'AUTHENTICATION' | 'TIMEOUT' | 'UNAVAILABLE' | 'BAD_GATEWAY';

const messageByCategory: Record<ExternalServiceFailureCategory, string> = {
  AUTHENTICATION: 'Mandi data service authentication failed',
  TIMEOUT: 'Mandi data service timed out',
  UNAVAILABLE: 'Government mandi service temporarily unavailable.',
  BAD_GATEWAY: 'Mandi data service is temporarily unavailable',
};

const statusByCategory: Record<ExternalServiceFailureCategory, number> = {
  AUTHENTICATION: 502,
  TIMEOUT: 504,
  UNAVAILABLE: 503,
  BAD_GATEWAY: 502,
};

export class ExternalServiceError extends AppError {
  public readonly category: ExternalServiceFailureCategory;

  public constructor(category: ExternalServiceFailureCategory) {
    super(messageByCategory[category], statusByCategory[category]);
    this.category = category;
  }
}
