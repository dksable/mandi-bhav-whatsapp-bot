import { env } from '../../../config/env.js';
import { MemoryCache } from '../../../cache/memoryCache.js';
import { logger } from '../../../utils/logger.js';
import {
  searchTextNormalizer,
  type SearchTextNormalizer,
} from '../normalizers/search-text-normalizer.js';
import type {
  CanonicalSearchEntity,
  SearchEntityType,
  SmartSearchContext,
  SmartSearchMatch,
  SmartSearchMatchType,
  SmartSearchResolution,
} from '../types/smart-search.types.js';
import { similarityScore } from './string-similarity.js';

type PreparedAlias = {
  entity: CanonicalSearchEntity;
  alias: string;
  normalizedAlias: string;
  phoneticAlias: string;
  matchType: SmartSearchMatchType;
};

const priorityFor = (matchType: SmartSearchMatchType): number => {
  switch (matchType) {
    case 'EXACT_CANONICAL':
      return 6;
    case 'EXACT_ALIAS':
      return 5;
    case 'NORMALIZED_ALIAS':
      return 4;
    case 'KNOWN_TYPO':
      return 3;
    case 'PHONETIC':
      return 2;
    case 'FUZZY':
      return 1;
  }
};

const containsTokenPhrase = (input: string, phrase: string): boolean => {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, 'u').test(input);
};

const uniqueMatches = (matches: SmartSearchMatch[]): SmartSearchMatch[] => {
  const bestByEntityId = new Map<string, SmartSearchMatch>();

  for (const match of matches) {
    const existing = bestByEntityId.get(match.entity.id);

    if (
      !existing ||
      match.score > existing.score ||
      (match.score === existing.score &&
        priorityFor(match.matchType) > priorityFor(existing.matchType))
    ) {
      bestByEntityId.set(match.entity.id, match);
    }
  }

  return [...bestByEntityId.values()].sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score;
    }

    return priorityFor(right.matchType) - priorityFor(left.matchType);
  });
};

const normalizedAliasLength = (
  normalizer: SearchTextNormalizer,
  match: SmartSearchMatch,
): number => normalizer.normalize(match.matchedAlias).length;

export class EntityMatcher {
  private readonly aliases: PreparedAlias[];
  private readonly cache: MemoryCache<SmartSearchResolution>;

  public constructor(
    private readonly entityType: SearchEntityType,
    entities: CanonicalSearchEntity[],
    private readonly normalizer: SearchTextNormalizer = searchTextNormalizer,
  ) {
    this.aliases = entities
      .filter((entity) => entity.active)
      .flatMap((entity) => this.toAliases(entity))
      .sort(
        (left, right) =>
          right.normalizedAlias.length - left.normalizedAlias.length,
      );
    this.cache = new MemoryCache<SmartSearchResolution>(
      env.smartSearch.cacheTtlSeconds * 1000,
      env.smartSearch.cacheMaxEntries,
    );
  }

  public match(
    input: string,
    context: SmartSearchContext = {},
  ): SmartSearchResolution {
    const startedAt = Date.now();
    const normalizedInput = this.normalizer.cleanForCandidateExtraction(input);
    const cacheKey = [
      this.entityType,
      normalizedInput,
      context.state ?? '',
      context.district ?? '',
    ].join('|');
    const cached = this.cache.get(cacheKey);

    if (cached) {
      logger.info('Smart search cache hit', {
        entityType: this.entityType,
        normalizedQuery: normalizedInput,
        cache: 'HIT',
      });
      return cached;
    }

    const candidates = this.rankWithContext(
      [
        ...this.exactMatches(normalizedInput),
        ...this.phoneticMatches(normalizedInput),
        ...this.fuzzyMatches(normalizedInput),
      ],
      context,
    ).slice(0, env.smartSearch.maxCandidates);
    const resolution = this.toResolution(input, normalizedInput, candidates);

    this.cache.set(cacheKey, resolution);
    logger.info('Smart search matched entity', {
      entityType: this.entityType,
      normalizedQuery: normalizedInput,
      status: resolution.status,
      matchType: resolution.selected?.matchType ?? null,
      confidenceBand: this.confidenceBand(resolution.selected?.score ?? 0),
      candidateCount: candidates.length,
      selectedCanonicalEntity:
        resolution.selected?.entity.canonicalName ?? null,
      contextUsed: Boolean(context.state ?? context.district ?? context.market),
      cache: 'MISS',
      processingDurationMs: Date.now() - startedAt,
    });

    return resolution;
  }

  private toAliases(entity: CanonicalSearchEntity): PreparedAlias[] {
    const canonical = this.normalizer.normalize(entity.canonicalName);
    const aliases = [
      {
        alias: entity.canonicalName,
        matchType: 'EXACT_CANONICAL' as const,
      },
      ...entity.aliases.map((alias) => ({
        alias,
        matchType: 'EXACT_ALIAS' as const,
      })),
      ...entity.hindiAliases.map((alias) => ({
        alias,
        matchType: 'EXACT_ALIAS' as const,
      })),
      ...entity.commonTypos.map((alias) => ({
        alias,
        matchType: 'KNOWN_TYPO' as const,
      })),
      ...entity.phoneticAliases.map((alias) => ({
        alias,
        matchType: 'PHONETIC' as const,
      })),
    ];

    return aliases.map(({ alias, matchType }) => {
      const normalizedAlias = this.normalizer.normalize(alias);

      return {
        entity: {
          ...entity,
          normalizedName: canonical,
        },
        alias,
        normalizedAlias,
        phoneticAlias: this.normalizer.phoneticKey(normalizedAlias),
        matchType,
      };
    });
  }

  private exactMatches(input: string): SmartSearchMatch[] {
    const matches = this.aliases
      .filter((alias) => containsTokenPhrase(input, alias.normalizedAlias))
      .map((alias) => ({
        entity: alias.entity,
        score: 1,
        matchType: alias.matchType,
        matchedInput: input,
        matchedAlias: alias.alias,
      }));
    const longestAliasLength = Math.max(
      0,
      ...matches.map((match) =>
        this.normalizer.normalize(match.matchedAlias).length,
      ),
    );

    return matches.filter(
      (match) =>
        this.normalizer.normalize(match.matchedAlias).length ===
        longestAliasLength,
    );
  }

  private phoneticMatches(input: string): SmartSearchMatch[] {
    const phoneticInput = this.normalizer.phoneticKey(input);

    return this.aliases
      .filter((alias) => alias.normalizedAlias.length > 3)
      .filter((alias) =>
        containsTokenPhrase(phoneticInput, alias.phoneticAlias),
      )
      .map((alias) => ({
        entity: alias.entity,
        score: 0.9,
        matchType: alias.matchType === 'KNOWN_TYPO' ? 'KNOWN_TYPO' : 'PHONETIC',
        matchedInput: input,
        matchedAlias: alias.alias,
      }));
  }

  private fuzzyMatches(input: string): SmartSearchMatch[] {
    const inputPhrases = this.toInputPhrases(input);

    return this.aliases
      .filter((alias) => alias.normalizedAlias.length > 3)
      .flatMap((alias) =>
        inputPhrases.map((phrase) => ({
          alias,
          phrase,
          score: similarityScore(phrase, alias.normalizedAlias),
        })),
      )
      .filter(({ score }) => score >= env.smartSearch.ambiguityThreshold)
      .map(({ alias, phrase, score }) => ({
        entity: alias.entity,
        score,
        matchType: alias.matchType === 'KNOWN_TYPO' ? 'KNOWN_TYPO' : 'FUZZY',
        matchedInput: phrase,
        matchedAlias: alias.alias,
      }));
  }

  private toInputPhrases(input: string): string[] {
    const tokens = input.split(' ').filter((token) => token.length > 0);
    const phrases = new Set<string>();

    for (let size = Math.min(3, tokens.length); size >= 1; size -= 1) {
      for (let index = 0; index <= tokens.length - size; index += 1) {
        phrases.add(tokens.slice(index, index + size).join(' '));
      }
    }

    return [...phrases].sort((left, right) => right.length - left.length);
  }

  private rankWithContext(
    matches: SmartSearchMatch[],
    context: SmartSearchContext,
  ): SmartSearchMatch[] {
    return uniqueMatches(matches).map((match) => {
      const sameState =
        context.state !== null &&
        context.state !== undefined &&
        match.entity.state === context.state;
      const sameDistrict =
        context.district !== null &&
        context.district !== undefined &&
        match.entity.district === context.district;

      return {
        ...match,
        score: Number(
          Math.min(
            1,
            match.score + (sameState ? 0.03 : 0) + (sameDistrict ? 0.03 : 0),
          ).toFixed(4),
        ),
      };
    });
  }

  private toResolution(
    originalInput: string,
    normalizedInput: string,
    candidates: SmartSearchMatch[],
  ): SmartSearchResolution {
    const selected = candidates[0] ?? null;
    const next = candidates[1] ?? null;

    if (!selected || selected.score < env.smartSearch.ambiguityThreshold) {
      return {
        status: 'NOT_FOUND',
        selected: null,
        candidates,
        originalInput,
        normalizedInput,
      };
    }

    const closeToNext =
      next !== null &&
      !this.isDominantExactMatch(selected, next) &&
      selected.score - next.score < env.smartSearch.minScoreGap;

    if (
      selected.score < env.smartSearch.highConfidenceThreshold ||
      closeToNext
    ) {
      return {
        status: 'AMBIGUOUS',
        selected: null,
        candidates,
        originalInput,
        normalizedInput,
      };
    }

    return {
      status: 'RESOLVED',
      selected,
      candidates,
      originalInput,
      normalizedInput,
    };
  }

  private isDominantExactMatch(
    selected: SmartSearchMatch,
    next: SmartSearchMatch,
  ): boolean {
    return (
      selected.score === 1 &&
      priorityFor(selected.matchType) > priorityFor(next.matchType) &&
      normalizedAliasLength(this.normalizer, selected) >
        normalizedAliasLength(this.normalizer, next)
    );
  }

  private confidenceBand(score: number): string {
    if (score >= env.smartSearch.highConfidenceThreshold) {
      return 'HIGH';
    }

    if (score >= env.smartSearch.ambiguityThreshold) {
      return 'MEDIUM';
    }

    return 'LOW';
  }
}
