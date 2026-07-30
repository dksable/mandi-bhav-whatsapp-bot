import { env } from '../../../config/env.js';
import { ORDINAL_SELECTIONS } from '../constants/smart-search.constants.js';
import { searchTextNormalizer } from '../normalizers/search-text-normalizer.js';
export class SearchClarificationService {
    pendingByKey = new Map();
    savePending(key, entityType, candidates) {
        const now = Date.now();
        const pending = {
            entityType,
            candidates,
            createdAt: now,
            expiresAt: now + env.smartSearch.clarificationTtlSeconds * 1000,
        };
        this.pendingByKey.set(key, pending);
        return pending;
    }
    resolveSelection(key, input) {
        const pending = this.pendingByKey.get(key);
        if (!pending || Date.now() > pending.expiresAt) {
            this.pendingByKey.delete(key);
            return null;
        }
        const selection = ORDINAL_SELECTIONS.get(searchTextNormalizer.normalize(input));
        if (selection === undefined) {
            return null;
        }
        const selected = pending.candidates[selection] ?? null;
        if (selected) {
            this.pendingByKey.delete(key);
        }
        return selected;
    }
    clear(key) {
        this.pendingByKey.delete(key);
    }
}
export const searchClarificationService = new SearchClarificationService();
//# sourceMappingURL=search-clarification.service.js.map