import { describe, it, expect, vi } from "vitest";
import { SendLime } from "../client.js";
import { SendLimeApiError, SendLimeNetworkError } from "../errors.js";

function mockFetch(response: object, status = 200) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(response),
  });
}

describe("SendLime constructor", () => {
  it("throws on missing API key", () => {
    expect(() => new SendLime("")).toThrow('must start with "sl_live_"');
  });

  it("throws on invalid API key prefix", () => {
    expect(() => new SendLime("sk_test_abc")).toThrow('must start with "sl_live_"');
  });

  it("creates client with valid key", () => {
    const client = new SendLime("sl_live_test123");
    expect(client.messages).toBeDefined();
    expect(client.balance).toBeDefined();
    expect(client.senders).toBeDefined();
    expect(client.pricing).toBeDefined();
    expect(client.batches).toBeDefined();
    expect(client.webhooks).toBeDefined();
  });
});

describe("messages.send", () => {
  it("sends correct POST request", async () => {
    const data = {
      batch_id: null,
      gateway_id: "gw_123",
      to: "+8801234567890",
      channel: "sms",
      status: "accepted",
      recipients_total: 1,
      sent: 1,
      failed: 0,
      sms_segments: 1,
      scheduled_at: null,
      cost_per_recipient: 0.25,
      total_charged: 0.25,
      credits_remaining: 99.75,
      messages: [{ id: "msg_1", to: "+8801234567890", gateway_id: "gw_123", status: "accepted", scheduled_at: null, error: null }],
    };
    const fetch = mockFetch({ success: true, data });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.messages.send({
      to: "+8801234567890",
      message: "Hello",
      channel: "sms",
    });

    expect(fetch).toHaveBeenCalledOnce();
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/messages");
    expect(opts.method).toBe("POST");
    expect(opts.headers.Authorization).toBe("Bearer sl_live_test");
    expect(JSON.parse(opts.body)).toEqual({
      to: "+8801234567890",
      message: "Hello",
      channel: "sms",
    });
    expect(result.gateway_id).toBe("gw_123");
    expect(result.messages).toHaveLength(1);
  });
});

describe("messages.list", () => {
  it("sends GET with query params", async () => {
    const fetch = mockFetch({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, total_pages: 0 },
    });
    const client = new SendLime("sl_live_test", { fetch });

    await client.messages.list({ limit: 10, page: 2 });

    const [url] = fetch.mock.calls[0];
    expect(url).toContain("limit=10");
    expect(url).toContain("page=2");
  });

  it("sends GET without params when none provided", async () => {
    const fetch = mockFetch({
      success: true,
      data: [],
      pagination: { page: 1, limit: 50, total: 0, total_pages: 0 },
    });
    const client = new SendLime("sl_live_test", { fetch });

    await client.messages.list();

    const [url] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/messages");
  });
});

describe("messages.get", () => {
  it("fetches single message by ID", async () => {
    const data = { id: "msg_1", recipient: "+880...", status: "delivered" };
    const fetch = mockFetch({ success: true, data, delivery_sync: { checked: false, updated: false } });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.messages.get("msg_1");

    const [url] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/messages/msg_1");
    expect(result.data.id).toBe("msg_1");
  });
});

describe("batches.get", () => {
  it("fetches batch by ID", async () => {
    const data = { batch_id: "batch_1", total: 5, delivered: 3, failed: 2 };
    const fetch = mockFetch({ success: true, data });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.batches.get("batch_1");

    const [url] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/batches/batch_1");
    expect(result.batch_id).toBe("batch_1");
  });
});

describe("balance.get", () => {
  it("returns balance and currency", async () => {
    const fetch = mockFetch({ success: true, data: { balance: 150.5, currency: "BDT" } });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.balance.get();

    expect(result.balance).toBe(150.5);
    expect(result.currency).toBe("BDT");
  });
});

describe("senders.list", () => {
  it("returns array of senders", async () => {
    const senders = [
      { id: null, brand_id: null, channel: "non-mask", type: "sms", sender: "SendLime", is_default: true },
    ];
    const fetch = mockFetch({ success: true, data: senders });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.senders.list();

    expect(result).toHaveLength(1);
    expect(result[0].is_default).toBe(true);
  });
});

describe("pricing.get", () => {
  it("passes country param", async () => {
    const fetch = mockFetch({ success: true, data: [{ channel: "non-mask", price: 0.25 }] });
    const client = new SendLime("sl_live_test", { fetch });

    await client.pricing.get({ country: "BD" });

    const [url] = fetch.mock.calls[0];
    expect(url).toContain("country=BD");
  });
});

describe("webhooks", () => {
  it("listLogs sends correct params", async () => {
    const fetch = mockFetch({
      success: true,
      data: [],
      pagination: { page: 1, limit: 50, total: 0, total_pages: 0 },
    });
    const client = new SendLime("sl_live_test", { fetch });

    await client.webhooks.listLogs({ status: "failed", limit: 10 });

    const [url] = fetch.mock.calls[0];
    expect(url).toContain("status=failed");
    expect(url).toContain("limit=10");
  });

  it("retryLog sends POST to correct endpoint", async () => {
    const fetch = mockFetch({ success: true, retried_from: "log_1", data: null });
    const client = new SendLime("sl_live_test", { fetch });

    await client.webhooks.retryLog("log_1");

    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/webhooks/logs/log_1/retry");
    expect(opts.method).toBe("POST");
  });
});

describe("error handling", () => {
  it("throws SendLimeApiError on 4xx/5xx", async () => {
    const fetch = mockFetch({ error: "Insufficient balance", required: 10, available: 5 }, 402);
    const client = new SendLime("sl_live_test", { fetch });

    await expect(client.balance.get()).rejects.toThrow(SendLimeApiError);

    try {
      await client.balance.get();
    } catch (err) {
      expect(err).toBeInstanceOf(SendLimeApiError);
      const apiErr = err as SendLimeApiError;
      expect(apiErr.status).toBe(402);
      expect(apiErr.message).toBe("Insufficient balance");
      expect(apiErr.body.required).toBe(10);
      expect(apiErr.body.available).toBe(5);
    }
  });

  it("throws SendLimeApiError with validation details on 422", async () => {
    const fetch = mockFetch(
      { error: "Validation failed", details: { to: ["Required"] } },
      422
    );
    const client = new SendLime("sl_live_test", { fetch });

    try {
      await client.messages.send({ to: "", message: "hi" });
    } catch (err) {
      const apiErr = err as SendLimeApiError;
      expect(apiErr.status).toBe(422);
      expect(apiErr.details).toEqual({ to: ["Required"] });
    }
  });

  it("throws SendLimeNetworkError on fetch failure", async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    const client = new SendLime("sl_live_test", { fetch });

    await expect(client.balance.get()).rejects.toThrow(SendLimeNetworkError);

    try {
      await client.balance.get();
    } catch (err) {
      expect(err).toBeInstanceOf(SendLimeNetworkError);
      expect((err as SendLimeNetworkError).message).toBe("fetch failed");
    }
  });

  it("handles rate limit with retry_after", async () => {
    const fetch = mockFetch({ error: "Rate limit exceeded", retry_after: 30 }, 429);
    const client = new SendLime("sl_live_test", { fetch });

    try {
      await client.messages.send({ to: "+880...", message: "hi" });
    } catch (err) {
      const apiErr = err as SendLimeApiError;
      expect(apiErr.status).toBe(429);
      expect(apiErr.retryAfter).toBe(30);
    }
  });
});

describe("verify.sendCode", () => {
  it("sends POST to /verify with params", async () => {
    const data = { request_id: "vrf_1", to: "+8801234567890", channel: "sms", status: "pending", expires_in: 300 };
    const fetch = mockFetch({ success: true, data });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.verify.sendCode({
      phone_number: "+8801234567890",
      channel: "sms",
    });

    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/verify");
    expect(opts.method).toBe("POST");
    expect(JSON.parse(opts.body)).toEqual({
      phone_number: "+8801234567890",
      channel: "sms",
    });
    expect(result.request_id).toBe("vrf_1");
    expect(result.expires_in).toBe(300);
  });

  it("passes optional params", async () => {
    const data = { request_id: "vrf_2", to: "+8801234567890", channel: "whatsapp", status: "pending", expires_in: 600 };
    const fetch = mockFetch({ success: true, data });
    const client = new SendLime("sl_live_test", { fetch });

    await client.verify.sendCode({
      phone_number: "+8801234567890",
      channel: "whatsapp",
      code_length: 4,
      expiry: 600,
      locale: "bn-bd",
      brand_id: "brand_1",
    });

    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.code_length).toBe(4);
    expect(body.expiry).toBe(600);
    expect(body.locale).toBe("bn-bd");
    expect(body.brand_id).toBe("brand_1");
  });
});

describe("verify.checkCode", () => {
  it("sends POST to /verify/check", async () => {
    const data = { request_id: "vrf_1", to: "+8801234567890", status: "verified", verified_at: "2025-01-01T00:00:00Z" };
    const fetch = mockFetch({ success: true, data });
    const client = new SendLime("sl_live_test", { fetch });

    const result = await client.verify.checkCode({
      request_id: "vrf_1",
      code: "123456",
    });

    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe("https://api.sendlime.com/api/v2/verify/check");
    expect(opts.method).toBe("POST");
    expect(JSON.parse(opts.body)).toEqual({
      request_id: "vrf_1",
      code: "123456",
    });
    expect(result.status).toBe("verified");
  });
});

describe("custom baseUrl", () => {
  it("uses custom base URL", async () => {
    const fetch = mockFetch({ success: true, data: { balance: 100, currency: "BDT" } });
    const client = new SendLime("sl_live_test", {
      fetch,
      baseUrl: "https://staging.sendlime.com/api/v2",
    });

    await client.balance.get();

    const [url] = fetch.mock.calls[0];
    expect(url).toBe("https://staging.sendlime.com/api/v2/balance");
  });

  it("strips trailing slash from baseUrl", async () => {
    const fetch = mockFetch({ success: true, data: { balance: 100, currency: "BDT" } });
    const client = new SendLime("sl_live_test", {
      fetch,
      baseUrl: "https://staging.sendlime.com/api/v2/",
    });

    await client.balance.get();

    const [url] = fetch.mock.calls[0];
    expect(url).toBe("https://staging.sendlime.com/api/v2/balance");
  });
});
