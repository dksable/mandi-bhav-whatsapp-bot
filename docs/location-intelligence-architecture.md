# Location Intelligence Architecture

Sprint location intelligence is deterministic and in memory. It does not use a
database, Redis, Google Maps, paid geocoding APIs, or LLMs.

## Responsibilities

- `LocationResolutionService` resolves text locations against the pilot
  catalogue in `src/data/location-aliases.ts`.
- `ConversationContextStore` keeps short-lived structured context by hashed
  sender key.
- `NominatimLocationClient` reverse-geocodes WhatsApp coordinates through
  OpenStreetMap Nominatim with timeout, throttle, cache, and safe logging.
- `NearestMandiService` uses Haversine distance to rank supported pilot mandis.
- `WhatsAppLocationMessageService` handles incoming WhatsApp `location`
  messages and updates preferred location context.

## Context Model

The context store keeps only structured fields needed for query completion:

```text
expectedField
commodity
market
district
state
preferredLocation
ambiguityCandidates
lastIntent
language
updatedAt
expiresAt
```

The key is `sha256(sender)`. Full phone numbers, raw message history, and exact
coordinates are not logged as identifiers.

## Location Resolution

Text resolution checks aliases in the pilot catalogue after deterministic
normalisation and transliteration. Ambiguous names, such as `Rampur`, return a
short candidate list and ask the user for state or district.

Coordinate resolution uses Nominatim only when WhatsApp sends a location message
or when `POST /api/v1/location/resolve` is called. Results are cached by rounded
coordinates to avoid repeated provider calls.

## Privacy

- No user identifiers are sent to Nominatim.
- Logs record whether coordinates were present, not the full coordinates.
- Phone numbers are masked in logs and context keys are hashed.
- There is no endpoint that dumps conversation context.
- Context is in memory and expires automatically.
