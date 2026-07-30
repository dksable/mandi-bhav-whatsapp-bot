import type { CanonicalSearchEntity, DictionaryValidationIssue } from '../types/smart-search.types.js';
export declare class DictionaryValidationService {
    validate(entities: CanonicalSearchEntity[]): DictionaryValidationIssue[];
}
