import { getPresentationTemplates } from '../templates/index.js';
import type { WhatsAppPresentationLanguage } from '../types/whatsapp-presentation.types.js';

export const formatPresentationServiceUnavailable = (
  language: WhatsAppPresentationLanguage,
): string => getPresentationTemplates(language).serviceUnavailable;

export const formatPresentationVoiceFailure = (
  language: WhatsAppPresentationLanguage,
): string => getPresentationTemplates(language).voiceFailure;
