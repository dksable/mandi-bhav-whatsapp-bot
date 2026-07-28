# Mandi Price API

## Endpoints

```http
GET /api/v1/mandi-prices
GET /api/v1/mandi/latest
GET /api/v1/mandi/search
GET /api/v1/mandi/market
GET /api/v1/mandi/district
```

Fetches mandi-price records from the official Government of India data source on
`data.gov.in`, validates the external response, and returns normalized records.
The `/api/v1/mandi-prices` endpoint is preserved for existing clients and
WhatsApp flow compatibility.

## Query Parameters

| Parameter   | Required | Rules                                                 |
| ----------- | -------- | ----------------------------------------------------- |
| `commodity` | No       | Trimmed non-empty string                              |
| `market`    | No       | Trimmed non-empty string                              |
| `state`     | No       | Trimmed non-empty string                              |
| `district`  | No       | Trimmed non-empty string                              |
| `limit`     | No       | Integer from `1` to `100`, defaults to `20`           |
| `offset`    | No       | Integer greater than or equal to `0`, defaults to `0` |

At least one of `commodity`, `market`, `state`, or `district` is required.
Unsupported query parameters are rejected.

Public filters map to government dataset fields:

```text
commodity -> filters[commodity]
market    -> filters[market]
state     -> filters[state.keyword]
district  -> filters[district]
variety   -> filters[variety]
grade     -> filters[grade]
```

New government endpoint query rules:

| Endpoint                | Required filters | Optional filters                  |
| ----------------------- | ---------------- | --------------------------------- |
| `/api/v1/mandi/latest`  | None             | `limit`, `offset`                 |
| `/api/v1/mandi/search`  | `commodity`      | `state`, `district`, `market`     |
| `/api/v1/mandi/market`  | `market`         | `state`, `limit`, `offset`        |
| `/api/v1/mandi/district`| `district`       | `state`, `limit`, `offset`        |

For new government endpoints, `limit` defaults to `DATA_GOV_DEFAULT_LIMIT`.

## Curl Examples

```bash
curl "http://localhost:3000/api/v1/mandi-prices?commodity=Wheat&market=Indore"
```

```bash
curl "http://localhost:3000/api/v1/mandi-prices?commodity=Onion&state=Maharashtra"
```

```bash
curl "http://localhost:3000/api/v1/mandi-prices?commodity=Soyabean&district=Indore&limit=20"
```

```bash
curl "http://localhost:3000/api/v1/mandi/latest?limit=10"
```

```bash
curl "http://localhost:3000/api/v1/mandi/search?commodity=Wheat&state=Madhya%20Pradesh&district=Indore&market=Indore"
```

```bash
curl "http://localhost:3000/api/v1/mandi/market?market=Indore&state=Madhya%20Pradesh"
```

```bash
curl "http://localhost:3000/api/v1/mandi/district?district=Indore&state=Madhya%20Pradesh"
```

## Postman-Ready Examples

```text
GET http://localhost:3000/api/v1/mandi-prices?commodity=Wheat&market=Indore
```

```text
GET http://localhost:3000/api/v1/mandi-prices?state=Madhya%20Pradesh&district=Indore
```

Optional header:

```text
X-Request-Id: local-debug-request
```

## Success Response

Legacy `/api/v1/mandi-prices` response:

```json
{
  "success": true,
  "message": "Mandi prices fetched successfully",
  "data": {
    "query": {
      "commodity": "Wheat",
      "market": "Indore",
      "state": null,
      "district": null
    },
    "count": 1,
    "prices": [
      {
        "state": "Madhya Pradesh",
        "district": "Indore",
        "market": "Indore",
        "commodity": "Wheat",
        "variety": "Lokwan",
        "grade": null,
        "arrivalDate": "27/07/2026",
        "minimumPrice": 2350,
        "maximumPrice": 2520,
        "modalPrice": 2440,
        "unit": "INR_PER_QUINTAL",
        "source": "DATA_GOV_IN"
      }
    ]
  },
  "meta": {
    "limit": 20,
    "offset": 0,
    "source": "data.gov.in",
    "fetchedAt": "2026-07-27T10:00:00.000Z",
    "cache": "MISS"
  }
}
```

New `/api/v1/mandi/*` response:

```json
{
  "success": true,
  "message": "Mandi prices fetched successfully",
  "data": {
    "query": {
      "commodity": "Wheat",
      "market": "Indore",
      "state": "Madhya Pradesh",
      "district": "Indore"
    },
    "count": 1,
    "prices": [
      {
        "commodity": "Wheat",
        "variety": "Lokwan",
        "market": "Indore",
        "district": "Indore",
        "state": "Madhya Pradesh",
        "price": {
          "min": 2350,
          "max": 2520,
          "modal": 2440
        },
        "arrivalDate": "27/07/2026",
        "grade": "FAQ"
      }
    ]
  },
  "meta": {
    "limit": 10,
    "offset": 0,
    "source": "data.gov.in",
    "fetchedAt": "2026-07-27T10:00:00.000Z",
    "cache": "MISS"
  }
}
```

## Empty Response

```json
{
  "success": true,
  "message": "No mandi price data found for the provided filters",
  "data": {
    "query": {
      "commodity": "Wheat",
      "market": "Unknown Mandi",
      "state": null,
      "district": null
    },
    "count": 0,
    "prices": []
  },
  "meta": {
    "limit": 20,
    "offset": 0,
    "source": "data.gov.in",
    "fetchedAt": "2026-07-27T10:00:00.000Z",
    "cache": "MISS"
  }
}
```

## Error Responses

Invalid query:

```json
{
  "success": false,
  "message": "At least one search filter is required",
  "errors": [
    {
      "field": "query",
      "message": "Provide commodity, market, state or district"
    }
  ],
  "requestId": "request-id"
}
```

Government API authentication failure:

```json
{
  "success": false,
  "message": "Mandi data service authentication failed",
  "requestId": "request-id"
}
```

Government API timeout:

```json
{
  "success": false,
  "message": "Mandi data service timed out",
  "requestId": "request-id"
}
```

Government API unavailable:

```json
{
  "success": false,
  "message": "Government mandi service temporarily unavailable.",
  "requestId": "request-id"
}
```

## Notes

- API keys are read from environment variables only.
- API keys are never returned in responses or logged intentionally.
- Government request URLs are logged with `api-key` redacted.
- No fake fallback prices are returned.
- The API preserves the source `arrivalDate`.
- This endpoint does not use a database.
- WhatsApp webhook integration is available through the Sprint 5 webhook flow.
