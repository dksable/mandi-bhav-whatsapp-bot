import { getTemplates } from '../templates/index.js';
export const formatExternalServiceErrorResponse = (language, category) => {
    const templates = getTemplates(language);
    if (category === 'TIMEOUT') {
        return templates.timeout;
    }
    if (category === 'GENERIC') {
        return templates.genericError;
    }
    return templates.externalUnavailable;
};
//# sourceMappingURL=error-response.formatter.js.map