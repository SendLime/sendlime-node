# @sendlime/node

Official SendLime SDK for sending SMS and WhatsApp messages. Works with Node.js, Edge Runtime, and Cloudflare Workers.

## Install

```bash
npm install @sendlime/node
```

## Quick Start

```typescript
import { SendLime } from "@sendlime/node";

const sendlime = new SendLime("sl_live_your_api_key");

// Send an SMS
const result = await sendlime.messages.send({
  to: "+8801XXXXXXXXX",
  message: "Hello from SendLime!",
});

console.log(result.messages[0].id);
```

## Send a WhatsApp Message

```typescript
const result = await sendlime.messages.send({
  to: "+8801XXXXXXXXX",
  message: "Hello via WhatsApp!",
  channel: "whatsapp",
});
```

## Send Bulk SMS

```typescript
const result = await sendlime.messages.send({
  to: ["+8801XXXXXXXXX", "+8801YYYYYYYYY"],
  message: "Bulk message",
  channel: "sms",
});

console.log(`Sent: ${result.sent}, Failed: ${result.failed}`);
```

## Schedule a Message

```typescript
const result = await sendlime.messages.send({
  to: "+8801XXXXXXXXX",
  message: "This will be sent later",
  schedule_time: "2025-12-31T10:00:00Z",
});
```

## All Methods

### Messages

```typescript
// Send message(s)
sendlime.messages.send({
  to: string | string[],
  message: string,
  channel?: "sms" | "whatsapp",  // default: "sms"
  brand_id?: string,
  schedule_time?: string,
})

// List messages with pagination
sendlime.messages.list({
  limit?: number,   // default: 50, max: 200
  page?: number,
  from?: string,    // ISO date
  to?: string,      // ISO date
})

// Get a single message by ID
sendlime.messages.get("message_id")
```

### Batches

```typescript
// Get batch status and messages
sendlime.batches.get("batch_id")
```

### Balance

```typescript
const { balance, currency } = await sendlime.balance.get();
// { balance: 150.5, currency: "BDT" }
```

### Senders

```typescript
const senders = await sendlime.senders.list();
// [{ id, brand_id, channel, type, sender, is_usable, subscription, ... }]
```

### Pricing

```typescript
const pricing = await sendlime.pricing.get({ country: "BD" });
// [{ channel: "non-mask", price: 0.25, currency: "BDT", unit: "sms_part" }, ...]
```

### Webhooks

```typescript
// List webhook delivery logs
sendlime.webhooks.listLogs({
  limit?: number,
  page?: number,
  status?: "succeeded" | "failed",
  message_id?: string,
})

// Retry a failed webhook
sendlime.webhooks.retryLog("log_id")
```

## Error Handling

```typescript
import { SendLime, SendLimeApiError, SendLimeNetworkError } from "@sendlime/node";

try {
  await sendlime.messages.send({ to: "+880...", message: "Hi" });
} catch (err) {
  if (err instanceof SendLimeApiError) {
    console.error(err.status);    // 402
    console.error(err.message);   // "Insufficient balance"
    console.error(err.body);      // { error, required, available }
    console.error(err.details);   // validation errors (422)
    console.error(err.retryAfter); // seconds to wait (429)
  }
  if (err instanceof SendLimeNetworkError) {
    console.error("Connection failed:", err.cause);
  }
}
```

## Custom Base URL

```typescript
const sendlime = new SendLime("sl_live_...", {
  baseUrl: "https://staging.sendlime.com/api/v2",
});
```

## Edge Runtime / Cloudflare Workers

The SDK uses native `fetch` and works everywhere. You can inject a custom `fetch` if needed:

```typescript
const sendlime = new SendLime("sl_live_...", {
  fetch: customFetchImplementation,
});
```

## License

MIT
