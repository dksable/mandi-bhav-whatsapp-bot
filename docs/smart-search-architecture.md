# Smart Search Architecture

Smart Search is a deterministic entity-matching layer for farmer messages. It resolves Hindi, Hinglish, English, common typos, and voice-transcription variants into trusted canonical values before the mandi-price flow calls the Government of India API.

The module intentionally does not use paid AI, LLMs, vector databases, Elasticsearch, Redis, or a database.

## Flow

```text
WhatsApp text or voice transcription
  -> message parser
  -> smart commodity/location matchers
  -> canonical Government API values
  -> mandi service
  -> WhatsApp response formatter
```

The same services are also exposed for direct diagnostics:

- `POST /api/v1/smart-search/commodity`
- `POST /api/v1/smart-search/extract`

## Module Layout

```text
src/modules/smart-search/
├── constants/
├── dictionaries/
├── matchers/
├── normalizers/
├── services/
└── types/
```

## Entity Model

Each dictionary record uses a canonical entity shape:

```ts
type SearchEntityType =
  'COMMODITY' | 'MARKET' | 'DISTRICT' | 'CITY' | 'STATE' | 'VARIETY' | 'GRADE';
```

Entities include:

- `canonicalName`: user-facing trusted name.
- `governmentApiValue`: exact value used for data.gov.in filters.
- `aliases`: English and Hinglish variants.
- `hindiAliases`: Devanagari variants.
- `phoneticAliases`: conservative voice/transliteration variants.
- `commonTypos`: known safe typo corrections.
- `state` and `district`: hierarchy for locations.

## Matching Strategy

Matching is explainable and staged:

1. Normalize text with Unicode cleanup, casing, punctuation cleanup, Devanagari nukta cleanup, and stopword removal for candidate extraction.
2. Check exact canonical names and aliases.
3. Check known typos.
4. Check conservative phonetic keys.
5. Apply Levenshtein similarity for fuzzy fallback.
6. Reject weak matches.
7. Return ambiguity when candidates are too close.

Thresholds are configurable through environment variables:

- `SMART_SEARCH_HIGH_CONFIDENCE_THRESHOLD`
- `SMART_SEARCH_AMBIGUITY_THRESHOLD`
- `SMART_SEARCH_MIN_SCORE_GAP`
- `SMART_SEARCH_MAX_CANDIDATES`

The defaults resolve clear aliases such as `Pyaaz`, `Onian`, `Gehu`, `Soyabin`, `Indoor`, and `Lasal ganv`, while ambiguous values such as `chana` return candidates instead of silently choosing one.

## Canonical Safety

The parser never sends raw noisy user values to the Government API when Smart Search is enabled. It sends only `governmentApiValue` from a resolved dictionary entity.

Examples:

| User text    | Canonical | Government API value |
| ------------ | --------- | -------------------- |
| `Onian`      | Onion     | Onion                |
| `Pyaaz`      | Onion     | Onion                |
| `Gehun`      | Wheat     | Wheat                |
| `Soya bean`  | Soybean   | Soybean              |
| `Indoor`     | Indore    | Indore               |
| `Lasal ganv` | Lasalgaon | Lasalgaon            |

## Cache

Smart Search uses the existing in-memory `MemoryCache` abstraction. Cache keys include entity type, normalized query, and location context where relevant.

Defaults:

- TTL: `3600` seconds
- Max entries: `5000`

This is intentionally process-local for the current sprint. The matcher and service boundaries can later be backed by Redis or a database without changing WhatsApp business logic.

## Dictionary Validation

Dictionary validation runs at application startup when Smart Search is enabled. It checks:

- duplicate IDs
- empty canonical names
- missing Government API values
- cross-type alias conflicts
- invalid location hierarchy

Same-type duplicate aliases are allowed because they represent legitimate ambiguity that must be resolved by clarification.

## Extension Guide

To add a commodity:

1. Add one canonical entity to `src/modules/smart-search/dictionaries/commodities.ts`.
2. Keep `governmentApiValue` aligned with data.gov.in.
3. Add common Hindi, Hinglish, phonetic, and typo variants.
4. Add or update unit tests for the new aliases.

To add a market or district:

1. Prefer extending the shared location catalogue.
2. Add hierarchy metadata where available.
3. Include safe aliases and common voice transcription mistakes.
4. Add tests for ambiguous markets when a name exists in multiple states.
