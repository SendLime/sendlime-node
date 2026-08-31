import { SendLimeApiError, SendLimeNetworkError } from "./errors.js";
import type {
  ApiErrorBody,
  Balance,
  BatchDetail,
  CheckCodeParams,
  CheckCodeResponse,
  GetMessageResponse,
  ListMessagesParams,
  ListMessagesResponse,
  ListWebhookLogsParams,
  ListWebhookLogsResponse,
  PricingEntry,
  PricingParams,
  RetryWebhookResponse,
  SendCodeParams,
  SendCodeResponse,
  SendLimeOptions,
  SendMessageParams,
  SendMessageResponse,
  Sender,
} from "./types.js";

const DEFAULT_BASE_URL = "https://api.sendlime.com/api/v2";

export class SendLime {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly _fetch: typeof globalThis.fetch;

  public readonly messages: Messages;
  public readonly batches: Batches;
  public readonly balance: BalanceResource;
  public readonly senders: Senders;
  public readonly pricing: Pricing;
  public readonly webhooks: Webhooks;
  public readonly verify: Verify;

  constructor(apiKey: string, options: SendLimeOptions = {}) {
    if (!apiKey || !apiKey.startsWith("sl_live_")) {
      throw new Error(
        'Invalid API key. Keys must start with "sl_live_".'
      );
    }

    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this._fetch = options.fetch ?? globalThis.fetch;

    this.messages = new Messages(this);
    this.batches = new Batches(this);
    this.balance = new BalanceResource(this);
    this.senders = new Senders(this);
    this.pricing = new Pricing(this);
    this.webhooks = new Webhooks(this);
    this.verify = new Verify(this);
  }

  /** @internal */
  async _request<T>(
    method: "GET" | "POST",
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
    };

    let response: Response;
    try {
      response = await this._fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      throw new SendLimeNetworkError(err);
    }

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      throw new SendLimeApiError(
        response.status,
        (json as ApiErrorBody) ?? { error: `HTTP ${response.status}` }
      );
    }

    return json as T;
  }
}

function toSearchParams(
  params: Record<string, string | number | undefined>
): string {
  const entries = Object.entries(params).filter(
    (e): e is [string, string | number] => e[1] !== undefined
  );
  if (entries.length === 0) return "";
  return "?" + new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString();
}

class Messages {
  constructor(private client: SendLime) {}

  async send(params: SendMessageParams): Promise<SendMessageResponse> {
    const res = await this.client._request<{ data: SendMessageResponse }>(
      "POST",
      "/messages",
      params
    );
    return res.data;
  }

  async list(params: ListMessagesParams = {}): Promise<ListMessagesResponse> {
    const qs = toSearchParams({
      limit: params.limit,
      page: params.page,
      from: params.from,
      to: params.to,
    });
    return this.client._request<ListMessagesResponse>("GET", `/messages${qs}`);
  }

  async get(id: string): Promise<GetMessageResponse> {
    return this.client._request<GetMessageResponse>(
      "GET",
      `/messages/${encodeURIComponent(id)}`
    );
  }
}

class Batches {
  constructor(private client: SendLime) {}

  async get(id: string): Promise<BatchDetail> {
    const res = await this.client._request<{ data: BatchDetail }>(
      "GET",
      `/batches/${encodeURIComponent(id)}`
    );
    return res.data;
  }
}

class BalanceResource {
  constructor(private client: SendLime) {}

  async get(): Promise<Balance> {
    const res = await this.client._request<{ data: Balance }>(
      "GET",
      "/balance"
    );
    return res.data;
  }
}

class Senders {
  constructor(private client: SendLime) {}

  async list(): Promise<Sender[]> {
    const res = await this.client._request<{ data: Sender[] }>(
      "GET",
      "/senders"
    );
    return res.data;
  }
}

class Pricing {
  constructor(private client: SendLime) {}

  async get(params: PricingParams = {}): Promise<PricingEntry[]> {
    const qs = toSearchParams({ country: params.country });
    const res = await this.client._request<{ data: PricingEntry[] }>(
      "GET",
      `/pricing${qs}`
    );
    return res.data;
  }
}

class Webhooks {
  constructor(private client: SendLime) {}

  async listLogs(
    params: ListWebhookLogsParams = {}
  ): Promise<ListWebhookLogsResponse> {
    const qs = toSearchParams({
      limit: params.limit,
      page: params.page,
      status: params.status,
      message_id: params.message_id,
    });
    return this.client._request<ListWebhookLogsResponse>(
      "GET",
      `/webhooks/logs${qs}`
    );
  }

  async retryLog(id: string): Promise<RetryWebhookResponse> {
    return this.client._request<RetryWebhookResponse>(
      "POST",
      `/webhooks/logs/${encodeURIComponent(id)}/retry`
    );
  }
}

class Verify {
  constructor(private client: SendLime) {}

  async sendCode(params: SendCodeParams): Promise<SendCodeResponse> {
    const res = await this.client._request<{ data: SendCodeResponse }>(
      "POST",
      "/verify",
      params
    );
    return res.data;
  }

  async checkCode(params: CheckCodeParams): Promise<CheckCodeResponse> {
    const res = await this.client._request<{ data: CheckCodeResponse }>(
      "POST",
      "/verify/check",
      params
    );
    return res.data;
  }
}
