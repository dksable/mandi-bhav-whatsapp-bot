# Mandi Bhav WhatsApp Bot

Production-ready backend foundation for a WhatsApp Mandi Bhav Bot.

Sprint 1 established the Express and TypeScript service foundation. Sprint 2
added a REST API for fetching mandi-price data from the official Government of
India data source on `data.gov.in`. Sprint 3 adds a deterministic Hindi,
Hinglish, and English message parser. Sprint 4 adds WhatsApp-ready multilingual
response formatting for parsed conversation flows. Sprint 5 integrates Meta
WhatsApp Cloud API webhooks and outbound text replies for the Meta test number.
Sprint 6 adds deterministic location intelligence, short-lived conversation
context, and WhatsApp location-message support.
Sprint 7 adds a repository-pattern conversation memory engine for multi-turn
WhatsApp conversations.
Sprint 8 adds deterministic Smart Search so noisy Hindi, Hinglish, English,
typo, and voice-transcription values resolve to canonical commodity and location
entities before mandi lookup.
Sprint 9 adds a faster Government Mandi API layer with in-memory caching,
stale-while-revalidate, request deduplication, retry, circuit breaker protection,
background refresh, safe metrics, and Render deployment guidance.
Sprint 10 adds a Better WhatsApp Reply UI presentation layer for concise,
farmer-friendly Hindi, Hinglish, and English mandi-price messages.

The project currently has no frontend, database, authentication, AI, paid BSP, or
paid services.

## Folder Structure

```text
src/
├── cache/
├── clients/
│   └── dataGov.client.ts
├── config/
│   ├── env.ts
│   └── constants.ts
├── controllers/
│   └── mandi.controller.ts
├── errors/
├── mappers/
│   └── mandi.mapper.ts
├── middleware/
├── normalisers/
├── parsers/
├── routes/
│   ├── health.routes.ts
│   ├── message.routes.ts
│   ├── mandi.routes.ts
│   └── index.ts
├── schemas/
├── services/
│   └── mandi.service.ts
├── types/
├── utils/
├── app.ts
└── server.ts
```

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=3000
APP_NAME=Mandi Bhav WhatsApp Bot

DATA_GOV_API_KEY=your_api_key
DATA_GOV_RESOURCE_ID=9ef84268-d588-465a-a308-a864a43d0070
DATA_GOV_BASE_URL=https://api.data.gov.in
DATA_GOV_DEFAULT_LIMIT=10
DATA_GOV_TIMEOUT_MS=15000

MANDI_CACHE_ENABLED=true
MANDI_CACHE_PROVIDER=memory
MANDI_CACHE_TTL_SECONDS=300
MANDI_CACHE_MAX_ENTRIES=10000
MANDI_CACHE_LATEST_TTL_SECONDS=300
MANDI_CACHE_LATEST_STALE_TTL_SECONDS=900
MANDI_CACHE_COMMODITY_TTL_SECONDS=600
MANDI_CACHE_COMMODITY_STALE_TTL_SECONDS=1800
MANDI_CACHE_MARKET_TTL_SECONDS=600
MANDI_CACHE_MARKET_STALE_TTL_SECONDS=1800
MANDI_CACHE_DISTRICT_TTL_SECONDS=600
MANDI_CACHE_DISTRICT_STALE_TTL_SECONDS=1800
MANDI_CACHE_REFERENCE_TTL_SECONDS=21600
MANDI_CACHE_REFERENCE_STALE_TTL_SECONDS=86400
MANDI_CACHE_EMPTY_RESULT_TTL_SECONDS=60
MANDI_CACHE_BACKGROUND_REFRESH_ENABLED=true
MANDI_CACHE_BACKGROUND_REFRESH_INTERVAL_SECONDS=300
MANDI_CACHE_BACKGROUND_REFRESH_CONCURRENCY=2
MANDI_CACHE_BACKGROUND_REFRESH_MAX_KEYS=20
MANDI_CACHE_REFRESH_FAILURE_COOLDOWN_SECONDS=120
MANDI_CACHE_HOT_KEY_THRESHOLD=10
MANDI_CACHE_HOT_KEY_WINDOW_SECONDS=900
MANDI_CACHE_WARMUP_ENABLED=false
MANDI_CACHE_WARMUP_COMMODITIES=
MANDI_CACHE_WARMUP_MARKETS=
MANDI_CACHE_WARMUP_LIMIT=5
MANDI_FALLBACK_ENABLED=true
MANDI_FALLBACK_MAX_AGE_DAYS=7
MANDI_FRESHNESS_RECENT_DAYS=3
MANDI_FRESHNESS_OLD_DAYS=7
MANDI_FALLBACK_ALLOW_DISTRICT=true
MANDI_FALLBACK_ALLOW_STATE=false
MANDI_FALLBACK_BACKGROUND_REFRESH=true
MANDI_FALLBACK_REFRESH_COOLDOWN_SECONDS=120

DATA_GOV_RETRY_MAX_ATTEMPTS=3
DATA_GOV_RETRY_BASE_DELAY_MS=500
DATA_GOV_RETRY_MAX_DELAY_MS=5000
DATA_GOV_RETRY_JITTER=true
DATA_GOV_CIRCUIT_BREAKER_ENABLED=true
DATA_GOV_CIRCUIT_FAILURE_THRESHOLD=5
DATA_GOV_CIRCUIT_FAILURE_WINDOW_SECONDS=60
DATA_GOV_CIRCUIT_OPEN_SECONDS=30

WHATSAPP_API_ENABLED=false
WHATSAPP_GRAPH_API_VERSION=v20.0
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_VERIFY_TOKEN=your_custom_verify_token
WHATSAPP_APP_SECRET=your_meta_app_secret
WHATSAPP_API_BASE_URL=https://graph.facebook.com
WHATSAPP_REQUEST_TIMEOUT_MS=10000
WHATSAPP_MAX_RETRIES=2
WHATSAPP_SIGNATURE_VALIDATION_ENABLED=true
WHATSAPP_REPLY_CONTEXT_ENABLED=true
WHATSAPP_DEDUP_TTL_SECONDS=600
WHATSAPP_DEDUP_MAX_ENTRIES=1000
WHATSAPP_DEBUG_LOGGING=false
WHATSAPP_BETTER_REPLY_UI_ENABLED=true
WHATSAPP_REPLY_MAX_RESULTS=3
WHATSAPP_REPLY_MAX_CHARACTERS=3500
WHATSAPP_REPLY_SHOW_SOURCE=true
WHATSAPP_REPLY_SHOW_VARIETY=true
WHATSAPP_REPLY_SHOW_GRADE=false
WHATSAPP_REPLY_SHOW_FRESHNESS_NOTE=true
WHATSAPP_REPLY_DEFAULT_UNIT=quintal

VOICE_NOTES_ENABLED=false
WHISPER_PROVIDER=whisper_cpp
WHISPER_BINARY_PATH=/app/whisper/whisper-cli
WHISPER_MODEL_PATH=/app/models/ggml-tiny.bin
WHISPER_LANGUAGE_MODE=auto
WHISPER_TIMEOUT_MS=45000
WHISPER_MAX_AUDIO_SECONDS=60
WHISPER_MAX_FILE_SIZE_MB=10
VOICE_TEMP_DIR=/tmp/mandi-bhav-voice
VOICE_DELETE_TEMP_FILES=true
VOICE_INCLUDE_TRANSCRIPTION_IN_REPLY=false
VOICE_MAX_CONCURRENT_TRANSCRIPTIONS=1
VOICE_MAX_QUEUE_SIZE=5
WHATSAPP_MEDIA_TIMEOUT_MS=15000
FFMPEG_BINARY_PATH=ffmpeg
FFPROBE_BINARY_PATH=ffprobe

LOCATION_INTELLIGENCE_ENABLED=true
CONVERSATION_CONTEXT_ENABLED=true
CONVERSATION_CONTEXT_TTL_SECONDS=1800
CONVERSATION_CONTEXT_MAX_ENTRIES=5000
LOCATION_PROVIDER=nominatim
NOMINATIM_BASE_URL=https://nominatim.openstreetmap.org
NOMINATIM_USER_AGENT=KisanMitraAI/1.0
LOCATION_PROVIDER_TIMEOUT_MS=10000
LOCATION_CACHE_TTL_SECONDS=86400
LOCATION_CACHE_MAX_ENTRIES=1000
LOCATION_COORDINATE_PRECISION=3
NEAREST_MANDI_MAX_RESULTS=3
NEAREST_MANDI_RADIUS_KM=100

SMART_SEARCH_ENABLED=true
SMART_SEARCH_HIGH_CONFIDENCE_THRESHOLD=0.88
SMART_SEARCH_AMBIGUITY_THRESHOLD=0.75
SMART_SEARCH_MIN_SCORE_GAP=0.08
SMART_SEARCH_MAX_CANDIDATES=3
SMART_SEARCH_CACHE_TTL_SECONDS=3600
SMART_SEARCH_CACHE_MAX_ENTRIES=5000
SMART_SEARCH_SHOW_AUTO_CORRECTION=false
SMART_SEARCH_CLARIFICATION_TTL_SECONDS=600
```

Environment variables are loaded with `dotenv` and validated with `zod`. The
application fails during startup if required values are missing or invalid.

Never commit a real `DATA_GOV_API_KEY`. Use `.env.example` as the safe template.
Never commit real Meta access tokens, app secrets, verify tokens, account IDs, or
phone numbers.

## Government API Setup

1. Create or use an official `data.gov.in` API key.
2. Use the official mandi price dataset resource ID in `DATA_GOV_RESOURCE_ID`.
3. Keep `DATA_GOV_BASE_URL` as `https://api.data.gov.in` unless the
   official platform changes its API base URL.

## Faster Mandi API Layer

The Government Mandi API integration uses a replaceable async cache provider.
The current implementation is in-memory only: no Redis, database, paid cache, or
frontend is added.

Cache behavior:

- Fresh cache hits avoid data.gov.in calls.
- Stale cache hits return immediately with `cache: "STALE"` and refresh in the
  background.
- Concurrent identical misses share one upstream request.
- Empty results are cached briefly for 60 seconds.
- Retry handles timeouts, network failures, `429`, and transient 5xx responses.
- A lightweight circuit breaker stops repeated failing calls and serves stale
  cache when available.

Useful development commands:

```bash
npm run cache:stats
npm run cache:clear -- mandi
npm run mandi:cache:perf
```

See `docs/mandi-cache-architecture.md` and `docs/mandi-cache-testing.md` for the
full architecture and testing guide.

## Better WhatsApp Reply UI

WhatsApp mandi-price replies use a dedicated presentation layer when
`WHATSAPP_BETTER_REPLY_UI_ENABLED=true`.

Example:

```text
🌾 *Gehu ka Mandi Bhav*

📍 *Indore Mandi*
Indore, Madhya Pradesh

💰 *Modal Price*
₹2,480 / per quintal

📊 *Price Range*
₹2,400 – ₹2,550 / per quintal

📅 *Data Date*
30 Jul 2026

🇮🇳 Source: Government of India — data.gov.in
```

Supported languages: Hindi, Hinglish, English.

Configurable display fields:

- `WHATSAPP_REPLY_SHOW_SOURCE`
- `WHATSAPP_REPLY_SHOW_VARIETY`
- `WHATSAPP_REPLY_SHOW_GRADE`
- `WHATSAPP_REPLY_SHOW_FRESHNESS_NOTE`
- `WHATSAPP_REPLY_MAX_RESULTS`
- `WHATSAPP_REPLY_MAX_CHARACTERS`

Preview locally:

```bash
npm run reply-ui:test -- single-hi
npm run reply-ui:test -- single-hinglish
npm run reply-ui:test -- single-en
npm run reply-ui:test -- multiple
```

See `docs/whatsapp-reply-ui-architecture.md` and
`docs/whatsapp-reply-ui-testing.md`.

## Latest Available Fallback

When data.gov.in times out, returns a temporary upstream failure, or returns an
empty response for a canonical query, the bot can use the latest successful
cached mandi-price record instead of immediately sending a service unavailable
reply.

Fallback order:

- Exact market cache.
- District cache, with a clear WhatsApp disclosure.
- State cache only when `MANDI_FALLBACK_ALLOW_STATE=true`.

Freshness labels:

- `TODAY`: 0 days old.
- `LATEST_AVAILABLE`: 1 to `MANDI_FRESHNESS_RECENT_DAYS`.
- `OLD`: after recent threshold up to `MANDI_FRESHNESS_OLD_DAYS`.
- `VERY_OLD`: older than the old threshold, shown only when within configured
  max fallback age.

The fallback reply always shows the actual data date. It does not claim a fixed
publish time; new data is described as updating automatically after the mandi
publishes it.

Render notes:

- Set Build Command to `npm ci && npm run build`.
- Set Start Command to `npm start`.
- Use Node `22.x`.
- Add the data.gov.in and WhatsApp environment variables in Render.
- In-memory cache resets on deploy, restart, and free-tier cold start.
- Multiple Render instances do not share cache; Redis can be added later by
  implementing the cache provider interface.

## Running Locally

```bash
npm run dev
```

The server starts on the port configured in `.env`.

## API Endpoints

### GET /

Returns basic project status.

```json
{
  "name": "Mandi Bhav WhatsApp Bot",
  "status": "Running",
  "version": "1.0.0"
}
```

### GET /health

Returns server health and runtime metadata.

### GET /api/v1/mandi-prices

Legacy endpoint that fetches normalized mandi prices from `data.gov.in`.

Supported query parameters:

```text
commodity
market
state
district
limit
offset
```

At least one of `commodity`, `market`, `state`, or `district` is required.
`limit` defaults to `20` and must be between `1` and `100`. `offset` defaults to
`0`.

Examples:

```bash
curl "http://localhost:3000/api/v1/mandi-prices?commodity=Wheat&market=Indore"
curl "http://localhost:3000/api/v1/mandi-prices?commodity=Onion&state=Maharashtra"
curl "http://localhost:3000/api/v1/mandi-prices?commodity=Soyabean&district=Indore&limit=20"
```

Success responses include normalized prices, the actual source-data
`arrivalDate`, `INR_PER_QUINTAL` as the unit, and metadata including source,
pagination, fetch time, and cache status.

No-result responses return HTTP `200` with an empty `prices` array.

### GET /api/v1/mandi/latest

Fetches latest mandi records without requiring filters.

```bash
curl "http://localhost:3000/api/v1/mandi/latest?limit=10"
```

### GET /api/v1/mandi/search

Searches mandi prices by required `commodity` and optional `state`, `district`,
and `market`.

```bash
curl "http://localhost:3000/api/v1/mandi/search?commodity=Wheat&state=Madhya%20Pradesh&district=Indore&market=Indore&limit=10"
```

### GET /api/v1/mandi/market

Fetches prices for a required `market` and optional `state`.

```bash
curl "http://localhost:3000/api/v1/mandi/market?market=Indore&state=Madhya%20Pradesh"
```

### GET /api/v1/mandi/district

Fetches prices for a required `district` and optional `state`.

```bash
curl "http://localhost:3000/api/v1/mandi/district?district=Indore&state=Madhya%20Pradesh"
```

Common error responses:

```json
{
  "success": false,
  "message": "At least one search filter is required",
  "errors": [
    {
      "field": "query",
      "message": "Provide commodity, market, state or district"
    }
  ]
}
```

```json
{
  "success": false,
  "message": "Mandi data service timed out"
}
```

Full endpoint documentation is available in [docs/mandi-api.md](docs/mandi-api.md).

### POST /api/v1/messages/parse

Parses Hindi, Hinglish, English, or mixed mandi-price messages into structured
filters. This endpoint does not call the government API.

```bash
curl -X POST http://localhost:3000/api/v1/messages/parse \
  -H "Content-Type: application/json" \
  -d '{"message":"Indore mandi me gehu ka bhav"}'
```

### POST /api/v1/messages/search

Parses a user message and searches mandi prices only when the query is complete.

```bash
curl -X POST http://localhost:3000/api/v1/messages/search \
  -H "Content-Type: application/json" \
  -d '{"message":"Wheat price in Indore mandi","limit":10}'
```

Full message API documentation is available in
[docs/message-api.md](docs/message-api.md).

### POST /api/v1/smart-search/commodity

Resolves a noisy commodity name to a canonical Government API value.

```bash
curl -X POST http://localhost:3000/api/v1/smart-search/commodity \
  -H "Content-Type: application/json" \
  -d '{"query":"Onian"}'
```

### POST /api/v1/smart-search/extract

Extracts canonical commodity and location entities from a farmer message.

```bash
curl -X POST http://localhost:3000/api/v1/smart-search/extract \
  -H "Content-Type: application/json" \
  -d '{"query":"Indoor mandi me onian ka bhav"}'
```

Smart Search documentation:

- [docs/smart-search-architecture.md](docs/smart-search-architecture.md)
- [docs/smart-search-testing.md](docs/smart-search-testing.md)

### POST /api/v1/conversation/respond

Parses a user message, searches mandi prices when enough information is present,
and returns both structured data and WhatsApp-ready plain text.

```bash
curl -X POST http://localhost:3000/api/v1/conversation/respond \
  -H "Content-Type: application/json" \
  -d '{"message":"Indore mandi me gehu ka bhav","limit":3}'
```

Full conversation API documentation is available in
[docs/conversation-api.md](docs/conversation-api.md).

### POST /api/v1/location/resolve

Resolves coordinates into a safe location summary and nearest supported pilot
mandis. This optional endpoint is useful for diagnostics and future internal
flows.

```bash
curl -X POST http://localhost:3000/api/v1/location/resolve \
  -H "Content-Type: application/json" \
  -d '{"latitude":22.7196,"longitude":75.8577}'
```

## Location Intelligence

Location intelligence is deterministic and uses only in-memory state.

Supported flows:

- Commodity first, then location: `Gehu ka bhav` followed by `Indore mandi`
- Location first, then commodity: `Mera location Indore hai` followed by
  `Gehu ka bhav`
- Ambiguous location clarification, for example `Rampur mandi ka bhav`
- WhatsApp `location` messages with coordinate validation

The pilot catalogue includes Indore, Ujjain, Bhopal, Nashik, Lasalgaon, Pune,
Mumbai, Nagpur, Jaipur, Delhi, Azadpur, Lucknow, Kanpur, Agra, Bijnor,
Najibabad, Ahmedabad, and Surat, plus an ambiguity example for Rampur.

Context is keyed by a SHA-256 hash of the WhatsApp sender. It stores only
structured query fields and expires automatically. There is no public context
dump endpoint.

Location architecture and testing documentation:

- [docs/location-intelligence-architecture.md](docs/location-intelligence-architecture.md)
- [docs/location-conversation-testing.md](docs/location-conversation-testing.md)

## Conversation Memory

Conversation memory is handled by `src/modules/conversation`. It stores
short-lived records by phone number and conversation ID, then merges the current
message with remembered crop, mandi, district, state, language, intent, last
question, and last response.

Examples:

- `Indore mandi` followed by `Gehu` resolves to an Indore Wheat mandi query.
- `Gehu ka bhav` followed by `Indore` resolves without asking again.

The repository interface is storage-agnostic. The current implementation is
in-memory to preserve the existing no-database deployment, and Redis, MongoDB,
or PostgreSQL adapters can be added later without changing business logic.

Conversation memory documentation:

- [docs/conversation-memory.md](docs/conversation-memory.md)

## Smart Search

Smart Search is deterministic and in-memory. It uses dictionaries,
normalization, known typo handling, phonetic matching, and conservative fuzzy
matching to resolve noisy user text to trusted canonical values.

Examples:

- `Onion`, `Onions`, `Pyaaz`, `Piyaz`, `Onian`, `प्याज`, and `कांदा` resolve to
  `Onion`.
- `Gehu`, `Gehun`, `Gahu`, `Wheat`, `गेहूं`, and `गेहू` resolve to `Wheat`.
- `Soyabean`, `Soybean`, `Soya bean`, `Soyabin`, and `सोयाबीन` resolve to
  `Soybean`.
- `Indoor`, `Indor`, and `इंदौर` resolve to `Indore`.
- `Lasal Gaon`, `Lasalganv`, and `लासलगांव` resolve to `Lasalgaon`.

Ambiguous terms such as `chana` return candidates for clarification instead of
silently selecting a low-confidence result.

## WhatsApp Voice Notes

Voice-note support is feature-flagged with `VOICE_NOTES_ENABLED`. When enabled,
incoming WhatsApp `audio` messages are downloaded from Meta, converted to mono
16 kHz WAV with ffmpeg when needed, transcribed locally with whisper.cpp, passed
through the existing multilingual parser/conversation flow, and answered with a
text reply.

Supported languages:

```text
Hindi
Hinglish
English
```

Supported audio MIME types:

```text
audio/ogg
audio/ogg; codecs=opus
audio/opus
audio/mpeg
audio/mp4
audio/aac
audio/wav
audio/x-wav
```

Default limits:

```text
Max duration: 60 seconds
Max file size: 10 MB
Max concurrent transcriptions: 1
Max in-memory queue size: 5
```

No audio is stored permanently. Temporary files use random filenames under
`VOICE_TEMP_DIR` and are deleted after processing.

Readiness and manual transcription:

```bash
npm run voice:check
npm run voice:transcribe -- ./samples/local-voice-note.ogg
```

Voice architecture and testing documentation:

- [docs/voice-note-architecture.md](docs/voice-note-architecture.md)
- [docs/voice-note-testing.md](docs/voice-note-testing.md)

### GET /webhooks/whatsapp

Meta webhook verification endpoint. It returns the raw `hub.challenge` as plain
text when `hub.verify_token` matches `WHATSAPP_VERIFY_TOKEN`.

### POST /webhooks/whatsapp

Receives signed Meta WhatsApp webhook events. Text, voice-note audio, and
location messages are processed through the existing conversation flow, and the
generated `replyText` is sent through Meta's Send Message API. Status events are
parsed and logged safely.

Webhook API documentation is available in
[docs/whatsapp-webhook-api.md](docs/whatsapp-webhook-api.md).

Meta test-number setup is available in
[docs/meta-whatsapp-setup.md](docs/meta-whatsapp-setup.md).

## Parser Overview

The parser is deterministic and does not use AI, LLMs, paid translation APIs, or
machine-learning services.

Supported languages:

- Hindi
- Hinglish
- English

Supported intents:

- `MANDI_PRICE`
- `GREETING`
- `HELP`
- `UNKNOWN`

Supported commodities include Wheat, Soybean, Onion, Potato, Mustard, Tomato,
Maize, Rice, Paddy, Gram, Bajra, Cotton, Groundnut, Garlic, Ginger, Chilli, and
Turmeric.

Parser flow:

1. Validate input.
2. Preserve original message.
3. Normalise text.
4. Detect language.
5. Detect intent.
6. Detect commodity.
7. Detect location.
8. Determine missing fields.
9. Calculate deterministic confidence.

Incomplete mandi-price queries return guidance instead of errors. User
preferences and conversation history are not stored. Hindi locations require
dictionary mapping for reliable government API searches, and commodity/location
dictionaries are designed to be extended.

## Conversation Formatting

The response formatter produces concise WhatsApp-ready plain text using simple
mobile-friendly formatting: bold text, line breaks, short numbered lists, and a
small number of emojis. It does not send WhatsApp messages.

Supported reply languages:

- Hindi
- Hinglish
- English

Conversation statuses:

- `DATA_FOUND`
- `MULTIPLE_RESULTS`
- `NO_DATA`
- `NEEDS_CLARIFICATION`
- `GUIDANCE`
- `UNSUPPORTED_INTENT`
- `EXTERNAL_SERVICE_ERROR`
- `INVALID_INPUT`

Prices use Indian number formatting, for example `₹2,350`. Dates preserve the
actual source-data date and are never replaced with the current date. Older
available data may include a short note that the date is shown above.

Single matching results use a compact price card. Multiple results use a
numbered list with a hard maximum of five shown records and a remaining-count
message when more records are available.

## WhatsApp Integration

Sprint 5 uses Meta WhatsApp Cloud API directly.

Flow:

1. Meta sends webhook events to `POST /webhooks/whatsapp`.
2. The backend verifies `X-Hub-Signature-256`.
3. Incoming text, voice-note audio, or location input is parsed.
4. The Sprint 4 conversation service generates WhatsApp-ready `replyText`.
5. The WhatsApp client sends the reply through Meta's `/messages` endpoint.

Incoming text, voice-note audio, and location messages are supported.
Message-status events are parsed and logged safely, but they do not trigger
replies. Duplicate incoming message IDs are tracked in memory to avoid duplicate
replies after webhook redelivery.

Security controls:

- Webhook signatures are validated with HMAC-SHA256.
- Production refuses to start if signature validation is disabled.
- Access tokens, app secrets, verify tokens, and full phone numbers are not logged.
- Phone numbers are masked in logs.
- There is no public arbitrary-send endpoint.
- Manual send testing is available only through a local CLI script.

## Cache Behaviour

Sprint 2 uses a small in-memory cache only. Successful government API responses
are cached by normalized filters, `limit`, and `offset`.

Defaults:

- TTL: 300 seconds
- Maximum entries: 100
- Errors and invalid requests are not cached

Every uncached valid search calls the external government API. Data availability
depends on the government source, and some mandis may not publish data every day.
The API always returns the actual source-data date and does not label records as
today unless the source date is today.

## Manual Live API Verification

After configuring real `DATA_GOV_API_KEY` and `DATA_GOV_RESOURCE_ID` values:

```bash
npm run verify:mandi-api
```

The script prints only safe summary information and never prints the API key.

## Build

```bash
npm run build
```

Run the compiled server:

```bash
npm start
```

## Render Deployment

Use these Render settings:

```text
Build Command: npm ci --include=dev && npm run build
Start Command: npm start
Health Check Path: /health
```

The start command runs `node dist/server.js`, so the build command must create
the `dist/` folder first. This repo also includes `render.yaml` with those
settings. The compiled `dist/` output is committed as a fallback for existing
Render services that still run only `npm start`.

Required Render environment variables:

```env
NODE_ENV=production
APP_NAME=Mandi Bhav WhatsApp Bot
DATA_GOV_API_KEY=your_api_key
DATA_GOV_RESOURCE_ID=9ef84268-d588-465a-a308-a864a43d0070
DATA_GOV_BASE_URL=https://api.data.gov.in
DATA_GOV_DEFAULT_LIMIT=10
DATA_GOV_TIMEOUT_MS=15000
MANDI_CACHE_ENABLED=true
MANDI_CACHE_TTL_SECONDS=300
MANDI_CACHE_MAX_ENTRIES=100
WHATSAPP_API_ENABLED=false
WHATSAPP_SIGNATURE_VALIDATION_ENABLED=true
VOICE_NOTES_ENABLED=false
WHISPER_PROVIDER=whisper_cpp
WHISPER_BINARY_PATH=/app/whisper/whisper-cli
WHISPER_MODEL_PATH=/app/models/ggml-tiny.bin
WHISPER_LANGUAGE_MODE=auto
WHISPER_TIMEOUT_MS=45000
WHISPER_MAX_AUDIO_SECONDS=60
WHISPER_MAX_FILE_SIZE_MB=10
VOICE_TEMP_DIR=/tmp/mandi-bhav-voice
VOICE_DELETE_TEMP_FILES=true
VOICE_INCLUDE_TRANSCRIPTION_IN_REPLY=false
VOICE_MAX_CONCURRENT_TRANSCRIPTIONS=1
VOICE_MAX_QUEUE_SIZE=5
WHATSAPP_MEDIA_TIMEOUT_MS=15000
FFMPEG_BINARY_PATH=ffmpeg
FFPROBE_BINARY_PATH=ffprobe
LOCATION_INTELLIGENCE_ENABLED=true
CONVERSATION_CONTEXT_ENABLED=true
CONVERSATION_CONTEXT_TTL_SECONDS=1800
CONVERSATION_CONTEXT_MAX_ENTRIES=5000
LOCATION_PROVIDER=nominatim
NOMINATIM_BASE_URL=https://nominatim.openstreetmap.org
NOMINATIM_USER_AGENT=KisanMitraAI/1.0
LOCATION_PROVIDER_TIMEOUT_MS=10000
LOCATION_CACHE_TTL_SECONDS=86400
LOCATION_CACHE_MAX_ENTRIES=1000
LOCATION_COORDINATE_PRECISION=3
NEAREST_MANDI_MAX_RESULTS=3
NEAREST_MANDI_RADIUS_KM=100
```

Render provides `PORT` automatically for web services.

Voice notes are disabled by default on the standard Render Node service. Use the
provided Dockerfile for a reproducible ffmpeg + whisper.cpp runtime when enabling
local speech-to-text. Render free instances may still be slow or unreliable for
CPU-heavy transcription.

## Testing

```bash
npm test
npm run test:watch
npm run test:coverage
npm run test:parser -- "Indore mandi me gehu ka bhav"
npm run test:conversation -- "Indore mandi me gehu ka bhav" --mock
npm run location:test -- "Gehu ka bhav"
npm run conversation:test-session
npm run smart-search:test -- "Pyaaz"
npm run smart-search:test-session
npm run whatsapp:test-send -- 919999999999 "Test message"
npm run voice:check
```

All automated tests mock government API calls and never depend on the live
government API.

## Code Quality

```bash
npm run lint
npm run format
```

## Current Limitations

- No database or Redis cache.
- Only Meta WhatsApp Cloud API test-number integration is implemented.
- Text, voice-note audio, and WhatsApp location messages are supported.
- Hindi/Hinglish parser is deterministic and dictionary-based.
- Smart Search dictionaries are intentionally limited to the current supported
  commodity and pilot-location catalogue.
- No frontend.
- No authentication.
- No AI or paid APIs are used.
- Conversation context is in memory only and resets on server restart.
- Duplicate webhook protection is in memory only and resets on server restart.
- No broadcasts, proactive messages, or managed templates are supported.
- Image, document, reaction, and interactive messages are not processed yet.
- Temporary Meta access tokens expire.
- Free hosting may have cold starts.
- Every complete uncached conversation query still depends on the government mandi API.
- Live data depends entirely on the official `data.gov.in` dataset.

## WhatsApp Troubleshooting

- Webhook verification failure: check callback URL, `WHATSAPP_API_ENABLED`, and verify token.
- Invalid signature: check `WHATSAPP_APP_SECRET` and raw body handling.
- Expired access token: generate a fresh temporary token or configure a system-user token.
- Phone number not added as test recipient: add it in Meta WhatsApp API setup.
- App not subscribed to events: subscribe to the `messages` webhook field.
- Wrong Phone Number ID: copy the test number's Phone Number ID from Meta setup.
- Government API unavailable: the bot returns a safe service-unavailable reply.
- Free-hosting cold start: use a warm hosting option when testing webhooks.
- Webhook receives events but reply is not delivered: check token permissions, Phone Number ID, and safe send logs.

## Future Roadmap

- Harden WhatsApp production operations after test-number validation.
- Expand Hindi/Hinglish parser dictionaries with more commodities and locations.
- Expand Smart Search dictionaries for more mandis, districts, varieties, and
  grades.
- Add persistence only when product requirements require it.
