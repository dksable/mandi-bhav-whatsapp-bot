import { searchTextNormalizer } from '../normalizers/search-text-normalizer.js';
export class DictionaryValidationService {
    validate(entities) {
        const issues = [];
        const ids = new Set();
        const aliases = new Map();
        for (const entity of entities) {
            if (ids.has(entity.id)) {
                issues.push({
                    code: 'DUPLICATE_ID',
                    entityId: entity.id,
                    message: `Duplicate entity ID: ${entity.id}`,
                });
            }
            ids.add(entity.id);
            if (entity.canonicalName.trim().length === 0) {
                issues.push({
                    code: 'EMPTY_CANONICAL_NAME',
                    entityId: entity.id,
                    message: 'Canonical name cannot be empty',
                });
            }
            if (entity.governmentApiValue.trim().length === 0) {
                issues.push({
                    code: 'MISSING_GOVERNMENT_VALUE',
                    entityId: entity.id,
                    message: 'Government API value is required',
                });
            }
            for (const alias of [
                entity.canonicalName,
                ...entity.aliases,
                ...entity.hindiAliases,
                ...entity.phoneticAliases,
                ...entity.commonTypos,
            ]) {
                const normalizedAlias = searchTextNormalizer.normalize(alias);
                const existingEntity = aliases.get(normalizedAlias);
                if (existingEntity &&
                    existingEntity.id !== entity.id &&
                    existingEntity.type !== entity.type &&
                    existingEntity.canonicalName !== entity.canonicalName) {
                    issues.push({
                        code: 'DUPLICATE_ALIAS',
                        entityId: entity.id,
                        message: `Alias "${alias}" conflicts with ${existingEntity.id}`,
                    });
                }
                aliases.set(normalizedAlias, entity);
            }
            if ((entity.type === 'MARKET' || entity.type === 'DISTRICT') &&
                entity.state === null) {
                issues.push({
                    code: 'INVALID_LOCATION_HIERARCHY',
                    entityId: entity.id,
                    message: 'Market and district entities require a state',
                });
            }
        }
        return issues;
    }
}
//# sourceMappingURL=dictionary-validation.service.js.map