import { getTemplates } from '../templates/index.js';
import type { ExternalServiceFailureCategory } from '../errors/external-service-error.js';
import type { MessageLanguage } from '../types/message.types.js';

export const formatExternalServiceErrorResponse = (
  language: MessageLanguage,
  category: ExternalServiceFailureCategory | 'GENERIC',
): string => {
  const templates = getTemplates(language);

  if (category === 'TIMEOUT') {
    return templates.timeout;
  }

  if (category === 'GENERIC') {
    return templates.genericError;
  }

  return templates.externalUnavailable;
};
