# WhatsApp Webhook API

Sprint 5 integrates Meta WhatsApp Cloud API webhooks and outbound text replies.
The webhook routes are provider callbacks and intentionally live outside
`/api/v1`.

## Endpoints

```http
GET /webhooks/whatsapp
POST /webhooks/whatsapp
```

## Verification

Meta calls the `GET` endpoint with:

```text
hub.mode=subscribe
hub.verify_token=your_verify_token
hub.challenge=random_challenge
```

When the verify token matches `WHATSAPP_VERIFY_TOKEN`, the endpoint returns the
exact challenge as plain text. Invalid tokens return `403`; missing challenge
returns `400`.

## Signature Validation

Webhook `POST` requests must include:

```text
X-Hub-Signature-256: sha256=<hmac>
```

The backend verifies HMAC-SHA256 over the exact raw body using
`WHATSAPP_APP_SECRET`. Invalid or missing signatures return `401` when
validation is enabled.

`WHATSAPP_SIGNATURE_VALIDATION_ENABLED=false` is allowed only in non-production
development. Production refuses to start with signature validation disabled.

## Supported Events

- Incoming text messages
- Message statuses such as `sent`, `delivered`, `read`, and `failed`
- Unknown valid event shapes, which are acknowledged and ignored

Unsupported message types receive a short text guidance reply. Status events do
not trigger replies.

## Acknowledgement Behaviour

For valid signed webhook events, the route returns HTTP `200` promptly and then
processes messages inside the running Node.js process. Processing errors are
caught and logged safely. This is not a durable job queue.

## Duplicate Handling

Incoming WhatsApp message IDs are tracked in an in-memory cache.

- TTL: `WHATSAPP_DEDUP_TTL_SECONDS`, default `600`
- Max entries: `WHATSAPP_DEDUP_MAX_ENTRIES`, default `1000`
- Duplicate message IDs do not send a second reply
- Cache resets when the server restarts

## Safe Example Payload

```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "fake-business-account-id",
      "changes": [
        {
          "field": "messages",
          "value": {
            "metadata": {
              "phone_number_id": "1234567890"
            },
            "messages": [
              {
                "from": "919876543210",
                "id": "wamid.fake-text-1",
                "timestamp": "1780000000",
                "type": "text",
                "text": {
                  "body": "Indore mandi me gehu ka bhav"
                }
              }
            ]
          }
        }
      ]
    }
  ]
}
```

Use fake payloads in tests and documentation. Do not commit real phone numbers or
real webhook payloads.

## Local Testing

Meta requires a public HTTPS callback URL.

Options:

- Deploy the backend first and use
  `https://your-service.example.com/webhooks/whatsapp`.
- Use a temporary HTTPS tunnel such as Cloudflare Tunnel or ngrok free tier.

Do not hard-code tunnel URLs.

## Error Responses

- Invalid verification token: `403`
- Missing verification challenge: `400`
- Missing or invalid signature: `401`
- Clearly malformed webhook payload: `400`
- Unknown but valid event: `200`
- Processing failure after acknowledgement: logged safely, no crash
