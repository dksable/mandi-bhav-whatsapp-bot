import { env } from '../config/env.js';
import { getTemplates } from '../templates/index.js';
import type { ExternalServiceFailureCategory } from '../errors/external-service-error.js';
import type { MessageLanguage } from '../types/message.types.js';
import {
  normalizePresentationLanguage,
  whatsappPresentationService,
} from '../modules/whatsapp-presentation/services/whatsapp-presentation.service.js';

export const formatExternalServiceErrorResponse = (
  language: MessageLanguage,
  category: ExternalServiceFailureCategory | 'GENERIC',
): string => {
  if (
    env.whatsapp.betterReplyUiEnabled &&
    (category === 'UNAVAILABLE' || category === 'AUTHENTICATION')
  ) {
    return whatsappPresentationService.formatServiceUnavailable(
      normalizePresentationLanguage(language),
    );
  }

  const templates = getTemplates(language);

  if (category === 'TIMEOUT') {
    return templates.timeout;
  }

  if (category === 'GENERIC') {
    return templates.genericError;
  }

  return templates.externalUnavailable;
};
