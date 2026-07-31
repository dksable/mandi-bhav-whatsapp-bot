# Mandi Cache Testing

## Local Verification

```bash
npm run lint
npm run build
npm test
```

The full integration suite uses Supertest and needs permission to bind a local
test server.

## Cache Hit Testing

Call the same endpoint twice:

```bash
curl "http://localhost:3000/api/v1/mandi/search?commodity=Wheat&market=Indore"
curl "http://localhost:3000/api/v1/mandi/search?commodity=gehu&market=indoor"
```

The second equivalent request should use the same canonical cache entry.

## Cache Miss Testing

Change a relevant filter such as `offset`, `district`, `market`, `variety`, or
`grade`. The cache key includes these filters, so a different query should miss.

## Stale Cache Testing

Lower TTL values locally:

```env
MANDI_CACHE_COMMODITY_TTL_SECONDS=1
MANDI_CACHE_COMMODITY_STALE_TTL_SECONDS=30
```

After the fresh TTL expires, a request should return quickly with stale data and
trigger background refresh.

## Retry Testing

Unit tests mock retryable responses and verify that `429`, `500`, and `503`
retry, while `400` does not.

## Circuit Breaker Testing

Unit tests verify that the breaker opens after the threshold, blocks external
calls while open, and closes after a successful half-open probe.

## Background Refresh Testing

Hot-key refresh is controlled by:

```env
MANDI_CACHE_HOT_KEY_THRESHOLD=10
MANDI_CACHE_HOT_KEY_WINDOW_SECONDS=900
MANDI_CACHE_BACKGROUND_REFRESH_INTERVAL_SECONDS=300
MANDI_CACHE_BACKGROUND_REFRESH_CONCURRENCY=2
MANDI_CACHE_BACKGROUND_REFRESH_MAX_KEYS=20
MANDI_CACHE_REFRESH_FAILURE_COOLDOWN_SECONDS=120
```

Failures preserve the existing stale entry and apply the cooldown.

## Cache Invalidation

Development-only CLI tools:

```bash
npm run cache:stats
npm run cache:clear -- mandi
npm run cache:clear -- commodity:onion
npm run cache:clear -- market:Indore
npm run cache:clear -- district:Indore
```

There are no public unrestricted cache-clear endpoints.

## Performance Script

```bash
npm run mandi:cache:perf
```

The script uses mocked Government API data and prints per-scenario latency and
external-call counts. It does not require production API keys.

## Render Troubleshooting

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Required output: `dist/server.js`
- Node version: `22.x`
- Add all required data.gov.in and WhatsApp environment variables in Render.
- In-memory cache resets on deploy/restart/cold start.
- Multiple Render instances do not share in-memory cache.
