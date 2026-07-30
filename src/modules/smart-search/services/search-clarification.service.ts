import { env } from '../../../config/env.js';
import { ORDINAL_SELECTIONS } from '../constants/smart-search.constants.js';
import { searchTextNormalizer } from '../normalizers/search-text-normalizer.js';
import type {
  PendingSearchClarification,
  SearchEntityType,
  SmartSearchMatch,
} from '../types/smart-search.types.js';

export class SearchClarificationService {
  private readonly pendingByKey = new Map<string, PendingSearchClarification>();

  public savePending(
    key: string,
    entityType: SearchEntityType,
    candidates: SmartSearchMatch[],
  ): PendingSearchClarification {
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

  public resolveSelection(key: string, input: string): SmartSearchMatch | null {
    const pending = this.pendingByKey.get(key);

    if (!pending || Date.now() > pending.expiresAt) {
      this.pendingByKey.delete(key);
      return null;
    }

    const selection = ORDINAL_SELECTIONS.get(
      searchTextNormalizer.normalize(input),
    );

    if (selection === undefined) {
      return null;
    }

    const selected = pending.candidates[selection] ?? null;

    if (selected) {
      this.pendingByKey.delete(key);
    }

    return selected;
  }

  public clear(key: string): void {
    this.pendingByKey.delete(key);
  }
}

export const searchClarificationService = new SearchClarificationService();
