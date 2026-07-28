import { getTemplates } from '../templates/index.js';
export const formatClarificationResponse = (parsedMessage, missingFields = parsedMessage.missingFields) => {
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
//# sourceMappingURL=clarification.formatter.js.map