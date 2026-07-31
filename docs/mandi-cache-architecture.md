# Mandi Cache Architecture

## Overview

The Faster API layer sits behind the existing controllers and `MandiGovService`.
Public API responses stay compatible, while `MandiService` now delegates cache,
deduplication, stale fallback, and circuit protection to `MandiCacheService`.

Flow:

```text
Controller
-> MandiGovService
-> MandiService
-> MandiCacheService
-> DataGovCircuitBreaker
-> DataGovClient
-> Mandi normalizer
```

WhatsApp, voice, location, conversation memory, and smart-search flows continue
to use the same `MandiGovService` entry points.

## Provider Abstraction

`AsyncCacheProvider` defines a Redis-ready contract with async `get`, `set`,
`delete`, `has`, `clearByPrefix`, `clear`, and `getStats` methods.

The current provider is `InMemoryCacheProvider`. It stores:

- value
- createdAt
- expiresAt
- staleUntil
- lastAccessedAt
- accessCount
- status

It bounds memory with `MANDI_CACHE_MAX_ENTRIES` and evicts expired entries first,
then least recently accessed entries.

## Cache Keys

`buildMandiCacheKey()` creates deterministic keys:

```text
mandi:market:api=v1|commodity=wheat|district=-|grade=-|limit=10|market=indore|offset=0|sort=arrival_desc_exact_match|state=madhya pradesh|type=market|variety=-
```

Aliases are canonicalized before key creation. For example, `gehu` and `Wheat`
share the same commodity token; `indoor` and `Indore` share the same market
token.

## TTL Strategy

- Latest: fresh 5 minutes, stale 15 minutes
- Commodity: fresh 10 minutes, stale 30 minutes
- Market: fresh 10 minutes, stale 30 minutes
- District: fresh 10 minutes, stale 30 minutes
- Reference: fresh 6 hours, stale 24 hours
- Empty results: fresh 1 minute, no long stale window

## Stale-While-Revalidate

Fresh hits return immediately and avoid data.gov.in.

Stale hits return immediately with `cache: "STALE"` and trigger one background
refresh. If refresh fails, the existing stale value is preserved until its stale
TTL ends.

Expired entries are removed and treated as cache misses.

## Request Deduplication

Concurrent identical misses share one in-flight promise. The in-flight map is
cleaned in `finally`, including failed requests, so later requests can retry.

## Retry Policy

`DataGovClient` retries network failures, timeouts, and HTTP
`408`, `425`, `429`, `500`, `502`, `503`, and `504`.

It does not retry `400`, `401`, `403`, `404`, malformed responses, or local
validation errors. Defaults are 3 total attempts, 500 ms base delay, 5000 ms max
delay, jitter enabled, and `Retry-After` honored.

## Circuit Breaker

`DataGovCircuitBreaker` has `CLOSED`, `OPEN`, and `HALF_OPEN` states.

After repeated upstream failures it opens and blocks new data.gov.in calls. The
cache layer returns stale data when available; otherwise the existing controlled
503 response is returned.

## Background Refresh

`MandiCacheService` refreshes stale hits on demand and can periodically refresh
hot keys. Refresh concurrency is limited, duplicate refreshes are prevented, and
failed keys get a cooldown.

The scheduler is stopped during process shutdown.

## Metrics

Safe internal metrics are available through `npm run cache:stats`:

```json
{
  "hits": 150,
  "misses": 25,
  "hitRate": 0.857,
  "staleHits": 8,
  "entryCount": 120,
  "inFlightCount": 0
}
```

Metrics do not expose cache keys, cached values, API keys, or user data.

## Graceful Degradation

When data.gov.in is unhealthy, response priority is:

1. Fresh cache
2. Stale cache
3. Existing controlled 503 error

User-facing WhatsApp copy remains handled by the existing formatter layer.

## Future Redis Migration

Redis can replace `InMemoryCacheProvider` by implementing `AsyncCacheProvider`.
The service and controller contracts should not need to change.

Current Render limitations:

- Cache resets on deploy, restart, and free-tier cold start.
- Multiple Render instances do not share cache.
- Background refresh runs independently per instance.
- This is safe for one instance; Redis is the next step for multi-instance scale.
