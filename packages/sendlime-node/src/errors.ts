import type { ApiErrorBody } from "./types.js";

export class SendLimeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SendLimeError";
  }
}

export class SendLimeApiError extends SendLimeError {
  public readonly status: number;
  public readonly body: ApiErrorBody;

  constructor(status: number, body: ApiErrorBody) {
    super(body.error || body.message || `API error ${status}`);
    this.name = "SendLimeApiError";
    this.status = status;
    this.body = body;
  }

  get details() {
    return this.body.details;
  }

  get retryAfter() {
    return this.body.retry_after;
  }
}

export class SendLimeNetworkError extends SendLimeError {
  public readonly cause: unknown;

  constructor(cause: unknown) {
    const msg =
      cause instanceof Error ? cause.message : "Network request failed";
    super(msg);
    this.name = "SendLimeNetworkError";
    this.cause = cause;
  }
}
