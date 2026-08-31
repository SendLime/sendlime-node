# SendLime SDK for Node.js

Official SDK for the [SendLime](https://sendlime.com) messaging API. Send SMS and WhatsApp messages from Node.js, Edge Runtime, and Cloudflare Workers.

## Packages

| Package | Description | npm |
|---------|-------------|-----|
| [`@sendlime/node`](packages/sendlime-node) | Core SDK — send messages, check balance, manage senders | [![npm](https://img.shields.io/npm/v/@sendlime/node)](https://www.npmjs.com/package/@sendlime/node) |
| [`@sendlime/better-auth`](packages/sendlime-better-auth) | Drop-in OTP sender for Better Auth phone verification | [![npm](https://img.shields.io/npm/v/@sendlime/better-auth)](https://www.npmjs.com/package/@sendlime/better-auth) |

## Quick Start

```bash
npm install @sendlime/node
```

```typescript
import { SendLime } from "@sendlime/node";

const sendlime = new SendLime("sl_live_your_api_key");

await sendlime.messages.send({
  to: "+8801XXXXXXXXX",
  message: "Hello from SendLime!",
});
```

## Better Auth Integration

```bash
npm install @sendlime/better-auth @sendlime/node
```

```typescript
import { betterAuth } from "better-auth";
import { phoneNumber } from "better-auth/plugins";
import { sendlimeOTP } from "@sendlime/better-auth";

export const auth = betterAuth({
  plugins: [
    phoneNumber({
      sendOTP: sendlimeOTP({
        apiKey: "sl_live_your_api_key",
        channel: "auto", // WhatsApp for BD numbers, SMS for others
      }),
    }),
  ],
});
```

## License

MIT
