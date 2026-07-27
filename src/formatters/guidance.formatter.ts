import { getTemplates } from '../templates/index.js';
import { MessageIntent, type ParsedMessage } from '../types/message.types.js';

export const formatGuidanceResponse = (
  parsedMessage: ParsedMessage,
): string => {
  const templates = getTemplates(parsedMessage.language);

  if (parsedMessage.intent === MessageIntent.GREETING) {
    return templates.greeting;
  }

  if (parsedMessage.intent === MessageIntent.HELP) {
    return templates.help;
  }

  return templates.unsupported;
};
