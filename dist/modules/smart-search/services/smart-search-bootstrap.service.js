import { env } from '../../../config/env.js';
import { logger } from '../../../utils/logger.js';
import { SMART_COMMODITY_ENTITIES } from '../dictionaries/commodities.js';
import { SMART_LOCATION_ENTITIES } from '../dictionaries/locations.js';
import { SMART_GRADE_ENTITIES, SMART_VARIETY_ENTITIES, } from '../dictionaries/varieties.js';
import { DictionaryValidationService } from './dictionary-validation.service.js';
let validated = false;
export const validateSmartSearchDictionaries = () => {
    if (validated || !env.smartSearch.enabled) {
        return;
    }
    const issues = new DictionaryValidationService().validate([
        ...SMART_COMMODITY_ENTITIES,
        ...SMART_LOCATION_ENTITIES,
        ...SMART_VARIETY_ENTITIES,
        ...SMART_GRADE_ENTITIES,
    ]);
    validated = true;
    if (issues.length === 0) {
        logger.info('Smart search dictionaries validated', {
            commodityCount: SMART_COMMODITY_ENTITIES.length,
            locationCount: SMART_LOCATION_ENTITIES.length,
        });
        return;
    }
    logger.error('Smart search dictionary validation failed', {
        issueCount: issues.length,
        issues,
    });
    if (!env.isProduction) {
        throw new Error('Smart search dictionary validation failed');
    }
};
//# sourceMappingURL=smart-search-bootstrap.service.js.map