import { AppError } from './app-error.js';
const messageByCategory = {
    AUTHENTICATION: 'Mandi data service authentication failed',
    TIMEOUT: 'Mandi data service timed out',
    UNAVAILABLE: 'Government mandi service temporarily unavailable.',
    BAD_GATEWAY: 'Mandi data service is temporarily unavailable',
};
const statusByCategory = {
    AUTHENTICATION: 502,
    TIMEOUT: 504,
    UNAVAILABLE: 503,
    BAD_GATEWAY: 502,
};
export class ExternalServiceError extends AppError {
    category;
    constructor(category) {
        super(messageByCategory[category], statusByCategory[category]);
        this.category = category;
    }
}
//# sourceMappingURL=external-service-error.js.map