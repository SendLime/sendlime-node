import { SendLime } from "@sendlime/node";
import type { Channel } from "@sendlime/node";

export interface SendLimeOTPOptions {
  apiKey: string;
  channel?: Channel | "auto";
  brandId?: string;
  messageTemplate?: string;
}

const DEFAULT_TEMPLATE = "Your verification code is {{code}}";

const WHATSAPP_PREFIXES = ["+880"];

function resolveChannel(
  phoneNumber: string,
  mode: Channel | "auto"
): { primary: Channel; fallback: Channel | null } {
  if (mode === "sms" || mode === "whatsapp") {
    return { primary: mode, fallback: null };
  }
  const isWhatsAppRegion = WHATSAPP_PREFIXES.some((p) =>
    phoneNumber.startsWith(p)
  );
  return isWhatsAppRegion
    ? { primary: "whatsapp", fallback: "sms" }
    : { primary: "sms", fallback: null };
}

export function sendlimeOTP(options: SendLimeOTPOptions) {
  const client = new SendLime(options.apiKey);
  const template = options.messageTemplate ?? DEFAULT_TEMPLATE;
  const mode = options.channel ?? "sms";

  return async ({
    phoneNumber,
    code,
  }: {
    phoneNumber: string;
    code: string;
  }): Promise<void> => {
    const message = template.replace("{{code}}", code);
    const { primary, fallback } = resolveChannel(phoneNumber, mode);

    try {
      await client.messages.send({
        to: phoneNumber,
        message,
        channel: primary,
        brand_id: options.brandId,
      });
    } catch (err) {
      if (fallback) {
        await client.messages.send({
          to: phoneNumber,
          message,
          channel: fallback,
          brand_id: options.brandId,
        });
        return;
      }
      throw err;
    }
  };
}
