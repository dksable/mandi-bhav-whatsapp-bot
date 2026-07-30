# Smart Search Testing

Smart Search can be tested without calling the Government API.

## Automated Checks

Run the full project checks:

```bash
npm run lint
npm run build
npm test
```

Run only smart-search tests:

```bash
npm test -- smart-search
npm test -- commodity-matcher
npm test -- location-matcher
```

## CLI Checks

Single query:

```bash
npm run smart-search:test -- "Pyaaz"
npm run smart-search:test -- "Indoor mandi me onian ka bhav"
npm run smart-search:test -- "Lasal ganv pyaz"
```

Interactive session:

```bash
npm run smart-search:test-session
```

## HTTP Checks

Commodity match:

```bash
curl -X POST http://localhost:3000/api/v1/smart-search/commodity \
  -H "Content-Type: application/json" \
  -d '{"query":"Onian"}'
```

Expected canonical output:

```json
{
  "success": true,
  "message": "Smart commodity search completed",
  "data": {
    "status": "RESOLVED",
    "selected": {
      "canonicalName": "Onion",
      "governmentApiValue": "Onion",
      "entityType": "COMMODITY"
    }
  }
}
```

Entity extraction:

```bash
curl -X POST http://localhost:3000/api/v1/smart-search/extract \
  -H "Content-Type: application/json" \
  -d '{"query":"Indoor mandi me onian ka bhav"}'
```

Expected canonical entities:

- Commodity: `Onion`
- Market: `Indore`

Ambiguous query:

```bash
curl -X POST http://localhost:3000/api/v1/smart-search/commodity \
  -H "Content-Type: application/json" \
  -d '{"query":"chana"}'
```

Expected status:

```json
{
  "status": "AMBIGUOUS",
  "selected": null
}
```

## WhatsApp Text Testing

Send these messages to the existing WhatsApp test number:

```text
Indoor mandi me onian ka bhav
Indor me gehu rate
Lasal ganv me pyaaz ka bhav
MP me soyabin rate
```

The bot should resolve the noisy commodity and location to canonical values before calling the mandi service.

## Voice Note Testing

1. Enable the existing voice-note module and configured transcription provider.
2. Send a short voice note saying: `Indoor mandi me onian ka bhav`.
3. Confirm logs show Smart Search resolution after transcription.
4. Confirm the mandi API receives canonical values like `Onion` and `Indore`.

## Regression Cases

Required cases:

- `Onion`, `Onions`, `Pyaaz`, `Pyaz`, `Piyaz`, `Onian`, `Onionn`, `प्याज`, `प्याज़`, `कांदा` resolve to `Onion`.
- `Gehu`, `Gehun`, `Gahu`, `Wheat`, `गेहूं`, `गेहू` resolve to `Wheat`.
- `Soyabean`, `Soybean`, `Soya bean`, `Soyabin`, `सोयाबीन` resolve to `Soybean`.
- `Indore`, `Indoor`, `Indor`, `इंदौर` resolve to `Indore`.
- `Lasalgaon`, `Lasal Gaon`, `Lasalganv`, `लासलगांव` resolve to `Lasalgaon`.
- `Chana` returns ambiguity instead of a silent low-confidence choice.
- Empty search text returns validation error.
