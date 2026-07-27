# Mandi Price API

## Endpoint

```http
GET /api/v1/mandi-prices
```

Fetches mandi-price records from the official Government of India data source on
`data.gov.in`, validates the external response, and returns normalized records.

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
commodity -> Commodity
market    -> Market
state     -> State
district  -> District
```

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
  "message": "Mandi data service is temporarily unavailable",
  "requestId": "request-id"
}
```

## Notes

- API keys are read from environment variables only.
- API keys are never returned in responses or logged intentionally.
- No fake fallback prices are returned.
- The API preserves the source `arrivalDate`.
- This endpoint does not use a database.
- WhatsApp webhook integration is available through the Sprint 5 webhook flow.
