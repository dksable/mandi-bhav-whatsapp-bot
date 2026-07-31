# WhatsApp Reply UI Architecture

## Overview

The WhatsApp Reply UI module formats already-normalized mandi-price data into
farmer-friendly WhatsApp text. It does not call data.gov.in, load conversation
memory, run Smart Search, send WhatsApp messages, or alter prices.

Flow:

```text
Text/voice/location input
-> Existing parser, memory, Smart Search
-> Existing MandiGovService
-> Existing normalized prices
-> WhatsAppPresentationService
-> Existing WhatsApp message sender
```

REST APIs continue returning structured JSON.

## WhatsApp Formatting

The module uses WhatsApp-supported formatting only:

- `*bold*`
- `_italic_` only when needed
- Plain line breaks
- Numbered lists for multiple results

It avoids HTML, markdown headings, tables, technical terms, and excessive emoji.

## Single Result

Single records highlight modal price first, then the min-max range:

```text
🌾 *Gehu ka Mandi Bhav*

📍 *Indore Mandi*
Indore, Madhya Pradesh

💰 *Modal Price*
₹2,480 / per quintal

📊 *Price Range*
₹2,400 – ₹2,550 / per quintal
```

Variety and grade are optional and controlled by environment flags.

## Multiple Results

Multiple records preserve the existing relevance/order from the Mandi service.
The formatter displays up to `WHATSAPP_REPLY_MAX_RESULTS`, adds a remaining
count, and suggests sending an exact market name.

## Price Formatting

Prices use Indian number formatting:

- `2480` -> `₹2,480`
- `12500` -> `₹12,500`
- `2480.5` -> `₹2,480.50`

Invalid or missing prices are not rendered as `₹NaN`.

When min, max, and modal are equal, the formatter displays one price instead of
repeating the same value.

## Date And Freshness

Supported input dates include `DD/MM/YYYY`, `YYYY-MM-DD`, and ISO timestamps.
Dates are localized for Hindi, Hinglish, and English.

Freshness states:

- `TODAY`: source date equals today in `APP_TIMEZONE`
- `RECENT`: 1-3 days old
- `OLD`: more than 3 days old
- `UNKNOWN`: missing or invalid date

The formatter always shows the actual data date when available and does not say
“today” unless the date is actually today.

## Message Length

`fitWhatsAppMessageWithinLimit()` keeps messages under
`WHATSAPP_REPLY_MAX_CHARACTERS` by adding optional sections only while they fit.
It does not slice through prices or dates.

## Languages

Templates are available for Hindi, Hinglish, and English. Unknown language falls
back to Hinglish.

## Feature Flag

Set `WHATSAPP_BETTER_REPLY_UI_ENABLED=false` to use the legacy formatter safely.

## Separation From Business Logic

The presentation layer receives structured data only. It does not fetch,
calculate, mutate, normalize, cache, or persist mandi prices.
