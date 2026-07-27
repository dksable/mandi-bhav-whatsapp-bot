# Meta WhatsApp Test Number Setup

Sprint 5 uses the Meta WhatsApp Cloud API test number directly. It does not use
Twilio, WATI, AiSensy, Interakt, or another BSP.

## Setup Steps

1. Create or select a Meta developer app.
2. Add the WhatsApp product.
3. Open WhatsApp API setup.
4. Identify the test phone number.
5. Add a recipient test phone number.
6. Copy the temporary access token.
7. Copy the Phone Number ID.
8. Copy the WhatsApp Business Account ID.
9. Configure local environment variables.
10. Deploy the backend or expose it using HTTPS.
11. Configure the callback URL:
    `https://your-service.example.com/webhooks/whatsapp`
12. Set the webhook verification token.
13. Subscribe to the `messages` webhook field.
14. Complete webhook verification.
15. Send a test WhatsApp message.
16. Verify that the bot replies.
17. Check safe application logs.
18. Replace temporary tokens before production use.

## Environment Variables

```env
WHATSAPP_API_ENABLED=true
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
```

Never commit real tokens, account IDs, app secrets, or phone numbers.

## Tokens

Temporary development access token:

- Useful for initial Meta test-number setup.
- Expires.
- Causes authentication failures after expiry.

Longer-lived production system-user token:

- Intended for production deployments.
- Managed in Meta Business tooling.
- Must be stored as an environment secret.

Sprint 5 does not automate token generation.

## Manual Test Send

Only use this in non-production environments:

```bash
npm run whatsapp:test-send -- 919999999999 "Test message"
```

The script validates the recipient, uses the WhatsApp client, masks the phone
number in output, and never prints the access token.

## Troubleshooting

Webhook verification failure:

- Check that `hub.verify_token` matches `WHATSAPP_VERIFY_TOKEN`.
- Confirm `WHATSAPP_API_ENABLED=true`.
- Confirm the callback URL is public HTTPS.

Invalid signature:

- Check `WHATSAPP_APP_SECRET`.
- Confirm raw request body capture is enabled.
- Do not disable signature validation in production.

Expired access token:

- Generate a fresh temporary token for development.
- Use a production system-user token before going live.

No reply delivered:

- Confirm the recipient number was added as a Meta test recipient.
- Confirm the app is subscribed to `messages`.
- Confirm `WHATSAPP_PHONE_NUMBER_ID` is correct.
- Check safe send-message logs.

Webhook receives events but reply is not delivered:

- Check the Phone Number ID.
- Check token permissions.
- Check whether the temporary token expired.
- Check whether the government mandi API is unavailable.

Free-hosting cold start:

- Meta may retry if acknowledgement is slow.
- Use a host that can keep the service warm during testing when possible.
