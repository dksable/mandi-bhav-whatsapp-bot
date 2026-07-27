import { getTemplates } from '../templates/index.js';
import type { MissingField, ParsedMessage } from '../types/message.types.js';

export const formatClarificationResponse = (
  parsedMessage: ParsedMessage,
  missingFields: MissingField[] = parsedMessage.missingFields,
): string => {
  const templates = getTemplates(parsedMessage.language);
  const missingCommodity = missingFields.includes('COMMODITY');
  const missingLocation = missingFields.includes('LOCATION');

  if (missingCommodity && missingLocation) {
    return templates.missingBoth;
  }

  if (missingCommodity) {
    return templates.missingCommodity;
  }

  return templates.missingLocation;
};
