# Conversation Memory

The conversation memory module lives under `src/modules/conversation`.

## Purpose

It lets WhatsApp users complete mandi-price questions across multiple turns:

```text
User: Indore mandi
Bot: Kaunsi fasal ka bhav jana chahte hain?
User: Gehu
Bot: returns Indore Wheat mandi price
```

It also preserves future-ready entity slots for weather, government schemes,
crop disease, pesticide, and fertilizer flows.

## Storage Model

`ConversationMemory` has the following production-facing shape:

```text
id
phoneNumber
conversationId
language
currentIntent
lastIntent
crop
mandi
district
state
context
lastQuestion
lastResponse
createdAt
updatedAt
expiresAt
```

The current implementation uses `InMemoryConversationMemoryRepository`. It is
intentionally behind `ConversationMemoryRepository`, so Redis, MongoDB, or
PostgreSQL can be added later without changing business logic.

## Expiry

Conversations expire after `CONVERSATION_CONTEXT_TTL_SECONDS`, which defaults to
`1800` seconds. Expired records are pruned during lookup.

## Processing Flow

```text
WhatsApp message
ConversationMemoryService.processMessage()
EntityExtractionService.extract()
ConversationContextResolverService.mergeContext()
Existing conversation business logic
ConversationMemoryService.updateConversation()
WhatsApp reply
```

## Privacy And Logs

Memory stores the phone number because the product requirement asks for it, but
logs always use masked phone numbers. Logs include conversation ID, intent,
resolved intent, memory usage, processing time, and confidence.

There is no mounted public endpoint that dumps conversation memory.
