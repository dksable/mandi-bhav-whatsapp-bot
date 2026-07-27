# Message Parser API

Sprint 3 adds deterministic Hindi, Hinglish, and English parsing for mandi-price
queries. It does not use AI, paid translation APIs, or machine-learning
services.

## Parse Endpoint

```http
POST /api/v1/messages/parse
```

Request:

```json
{
  "message": "Indore mandi me gehu ka bhav"
}
```

Response:

```json
{
  "success": true,
  "message": "Message parsed successfully",
  "data": {
    "originalMessage": "Indore mandi me gehu ka bhav",
    "normalisedMessage": "indore mandi me gehu ka bhav",
    "intent": "MANDI_PRICE",
    "language": "HINGLISH",
    "commodity": "Wheat",
    "market": "Indore",
    "district": null,
    "state": null,
    "rawLocation": "indore",
    "locationRequiresMapping": false,
    "missingFields": [],
    "matchedTerms": {
      "intent": "bhav",
      "commodity": "gehu",
      "location": "indore"
    },
    "confidence": 0.85
  }
}
```

The parse endpoint never calls the government API.

## Search Endpoint

```http
POST /api/v1/messages/search
```

Request:

```json
{
  "message": "Wheat price in Indore mandi",
  "limit": 10
}
```

The endpoint parses the message and calls the existing mandi-price service only
when intent is `MANDI_PRICE`, commodity is present, a location is present, and no
unsupported Hindi location mapping is required.

Success response:

```json
{
  "success": true,
  "message": "Mandi prices fetched successfully",
  "data": {
    "parsedQuery": {
      "intent": "MANDI_PRICE",
      "language": "ENGLISH",
      "commodity": "Wheat",
      "market": "Indore",
      "district": null,
      "state": null,
      "missingFields": [],
      "confidence": 0.85
    },
    "count": 1,
    "prices": []
  },
  "meta": {
    "requestId": "request-id",
    "source": "data.gov.in",
    "cache": "MISS",
    "fetchedAt": "2026-07-27T10:00:00.000Z"
  }
}
```

## Request Schemas

Parse:

```json
{
  "message": "string, 2 to 300 characters"
}
```

Search:

```json
{
  "message": "string, 2 to 300 characters",
  "limit": "optional integer from 1 to 100, defaults to 10"
}
```

Unsupported fields are rejected.

## Missing Fields

Missing commodity:

```json
{
  "success": true,
  "message": "Kripya fasal ka naam bhi batayein",
  "data": {
    "status": "NEEDS_CLARIFICATION",
    "suggestion": "Example: Indore mandi gehu ka bhav"
  }
}
```

Missing location:

```json
{
  "success": true,
  "message": "Please provide the mandi or city name",
  "data": {
    "status": "NEEDS_CLARIFICATION",
    "suggestion": "Example: Wheat price in Indore mandi"
  }
}
```

## Guidance Responses

Greeting:

```json
{
  "success": true,
  "message": "Namaste! Mandi bhav dekhne ke liye fasal aur mandi ka naam likhein.",
  "data": {
    "status": "GUIDANCE",
    "intent": "GREETING",
    "language": "HINGLISH"
  }
}
```

Help:

```json
{
  "success": true,
  "message": "Enter the commodity and mandi name.",
  "data": {
    "status": "GUIDANCE",
    "intent": "HELP",
    "language": "ENGLISH"
  }
}
```

Unsupported:

```json
{
  "success": true,
  "message": "Currently I can only provide mandi prices",
  "data": {
    "status": "UNSUPPORTED_INTENT",
    "intent": "UNKNOWN",
    "supportedFeature": "MANDI_PRICE",
    "suggestion": "Example: Wheat price in Indore mandi"
  }
}
```

## Curl Commands

```bash
curl -X POST http://localhost:3000/api/v1/messages/parse \
  -H "Content-Type: application/json" \
  -d '{"message":"Indore mandi me gehu ka bhav"}'
```

```bash
curl -X POST http://localhost:3000/api/v1/messages/search \
  -H "Content-Type: application/json" \
  -d '{"message":"Wheat price in Indore mandi","limit":10}'
```

```bash
curl -X POST http://localhost:3000/api/v1/messages/search \
  -H "Content-Type: application/json" \
  -d '{"message":"इंदौर मंडी में गेहूं का भाव","limit":10}'
```
