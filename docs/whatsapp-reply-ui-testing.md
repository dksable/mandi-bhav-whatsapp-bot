# WhatsApp Reply UI Testing

## Automated Tests

```bash
npm run lint
npm run build
npm test
```

The full suite includes regression coverage for text, voice, location,
conversation memory, Smart Search, webhook validation, cache, and REST JSON
compatibility.

## Local Preview

```bash
npm run reply-ui:test -- single-hi
npm run reply-ui:test -- single-hinglish
npm run reply-ui:test -- single-en
npm run reply-ui:test -- multiple
npm run reply-ui:test -- no-data
npm run reply-ui:test -- old-data
npm run reply-ui:preview
```

The preview script uses static sample data and does not call data.gov.in.

## Manual WhatsApp Testing

Send:

```text
Indore mandi me gehu ka bhav
```

Expected:

- Commodity title
- Market heading
- Modal price highlighted
- Min-max range
- Data date
- Government source

Also test:

```text
Indore mandi
Gehu
Gehu ka bhav
Indore
```

These should continue to use conversation memory and ask only for missing
information.

## No-Data Testing

Use a rare commodity/location combination in development and confirm the reply
shows user-friendly suggestions instead of a technical error.

## Old-Data Testing

Use the preview script:

```bash
npm run reply-ui:test -- old-data
```

Confirm the message includes the source date and the latest-available-record
note.

## Character Limit Troubleshooting

Lower the limit locally:

```env
WHATSAPP_REPLY_MAX_CHARACTERS=500
```

Multiple-result replies should show fewer optional sections rather than cutting
through a price or date.

## Render Notes

Add the reply UI environment variables in Render. Defaults are safe, but explicit
values make deployments easier to audit.
