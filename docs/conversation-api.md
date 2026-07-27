# Conversation API

Sprint 4 exposes a WhatsApp-ready response endpoint. It returns both structured
data and a concise chat message that can later be sent through WhatsApp.

No Meta WhatsApp API integration exists in this sprint.

## Endpoint

```http
POST /api/v1/conversation/respond
```

## Request Schema

```json
{
  "message": "string, 2 to 300 characters",
  "limit": "optional integer from 1 to 100, defaults to 3"
}
```

## Response Schema

```json
{
  "success": true,
  "message": "Conversation response generated successfully",
  "data": {
    "status": "DATA_FOUND",
    "language": "HINGLISH",
    "intent": "MANDI_PRICE",
    "parsedQuery": {
      "commodity": "Wheat",
      "market": "Indore",
      "district": null,
      "state": null,
      "missingFields": [],
      "confidence": 0.85
    },
    "replyText": "WhatsApp-ready text",
    "prices": []
  },
  "meta": {
    "requestId": "request-id",
    "source": "data.gov.in",
    "cache": "MISS",
    "generatedAt": "2026-07-28T10:00:00.000Z"
  }
}
```

## Conversation Statuses

```text
DATA_FOUND
MULTIPLE_RESULTS
NO_DATA
NEEDS_CLARIFICATION
GUIDANCE
UNSUPPORTED_INTENT
EXTERNAL_SERVICE_ERROR
INVALID_INPUT
```

## Curl Examples

Hinglish:

```bash
curl -X POST http://localhost:3000/api/v1/conversation/respond \
  -H "Content-Type: application/json" \
  -d '{"message":"Indore mandi me gehu ka bhav","limit":3}'
```

English:

```bash
curl -X POST http://localhost:3000/api/v1/conversation/respond \
  -H "Content-Type: application/json" \
  -d '{"message":"Wheat price in Indore mandi","limit":3}'
```

Hindi:

```bash
curl -X POST http://localhost:3000/api/v1/conversation/respond \
  -H "Content-Type: application/json" \
  -d '{"message":"इंदौर मंडी में गेहूं का भाव","limit":3}'
```

## Single-Result Reply

```text
🌾 *Gehu ka Mandi Bhav*

📍 Mandi: Indore
📅 Data date: 28 Jul 2026

Variety: Lokwan
Minimum: ₹2,350 per quintal
Maximum: ₹2,520 per quintal
Modal: ₹2,440 per quintal

Source: data.gov.in
```

## Multiple-Result Reply

```text
🌾 *Wheat Mandi Prices*
📅 Data date: 28 Jul 2026

1. *Indore*
   Variety: Lokwan
   Modal: ₹2,440 per quintal
   Range: ₹2,350–₹2,520

2. *Sanwer*
   Variety: Mill Quality
   Modal: ₹2,410 per quintal
   Range: ₹2,320–₹2,490

Source: data.gov.in
```

When more records exist than can be shown, the reply includes a remaining-count
line and a short refine-search suggestion.

## Missing Fields

Missing commodity:

```text
Please provide the commodity name.

Example:
Wheat price in Indore mandi
```

Missing location:

```text
Kripya mandi, city ya district ka naam bhi likhein.

Example:
Indore mandi me gehu ka bhav
```

Missing both:

```text
कृपया फसल और मंडी का नाम लिखें।

उदाहरण:
इंदौर मंडी में गेहूं का भाव
```

## Greeting

```text
Namaste 🙏

Mandi bhav dekhne ke liye fasal aur mandi ka naam likhein.

Example:
Indore mandi me gehu ka bhav
```

## Help

```text
*How to check mandi prices*

Enter the commodity and market name together.

Examples:
• Wheat Indore mandi
• Onion Nashik market
• Mustard Jaipur mandi
```

## Unsupported Intent

```text
Currently, I can only provide mandi prices.

Example:
Wheat price in Indore mandi
```

## No Data

No-data is a successful HTTP `200` response with status `NO_DATA`.

```text
No mandi price data was found for this search.

Commodity: Wheat
Market: Indore

Please enter the exact market, district or commodity name.
Example: Wheat price in Indore mandi
```

## External-Service Errors

Timeout and upstream failures are converted into safe WhatsApp-ready text. Raw
upstream details, credentials, and request URLs are never included in `replyText`.

Timeout:

```text
The mandi data service is taking too long to respond.

Please try again later.
```

Unavailable:

```text
The mandi price service is currently unavailable.

Please try again later.
```
