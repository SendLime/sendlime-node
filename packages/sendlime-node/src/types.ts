export type Channel = "sms" | "whatsapp";

export type MessageStatus =
  | "accepted"
  | "pending"
  | "delivered"
  | "failed"
  | "rejected"
  | "undelivered"
  | "unknown";

export interface SendLimeOptions {
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
}

// ── Messages ──

export interface SendMessageParams {
  to: string | string[];
  message: string;
  channel?: Channel;
  brand_id?: string;
  schedule_time?: string;
}

export interface SendMessageResult {
  id: string | null;
  to: string;
  gateway_id: string | null;
  status: MessageStatus;
  scheduled_at: string | null;
  error: string | null;
}

export interface SendMessageResponse {
  batch_id: string | null;
  gateway_id: string | null;
  to: string | string[];
  channel: Channel;
  status: MessageStatus | "partial" | "scheduled";
  recipients_total: number;
  sent: number;
  failed: number;
  sms_segments: number;
  scheduled_at: string | null;
  cost_per_recipient: number;
  total_charged: number;
  credits_remaining: number;
  messages: SendMessageResult[];
}

export interface ListMessagesParams {
  limit?: number;
  page?: number;
  from?: string;
  to?: string;
}

export interface MessageListItem {
  id: string;
  batchId: string | null;
  recipient: string;
  message: string;
  channel: string;
  status: MessageStatus;
  price: string;
  gatewayId: string | null;
  errorMessage: string | null;
  scheduledAt: string | null;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ListMessagesResponse {
  data: MessageListItem[];
  pagination: Pagination;
}

export interface DeliverySync {
  checked: boolean;
  updated: boolean;
  previous_status?: string;
  provider_status?: string;
}

export interface MessageDetail {
  id: string;
  batch_id: string | null;
  gateway_id: string | null;
  recipient: string;
  message: string;
  channel: string;
  status: MessageStatus;
  price: number;
  error: string | null;
  scheduled_at: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface GetMessageResponse {
  data: MessageDetail;
  delivery_sync: DeliverySync;
}

// ── Batches ──

export interface BatchMessage {
  id: string;
  batch_id: string | null;
  to: string;
  channel: Channel;
  sender_type: string;
  status: MessageStatus;
  cost: number;
  gateway_id: string | null;
  scheduled_at: string | null;
  error: string | null;
  created_at: string;
}

export interface BatchDetail {
  batch_id: string;
  total: number;
  accepted: number;
  pending: number;
  delivered: number;
  failed: number;
  unknown: number;
  total_cost: number;
  messages: BatchMessage[];
}

// ── Balance ──

export interface Balance {
  balance: number;
  currency: string;
}

// ── Senders ──

export interface WhatsAppSubscription {
  state: "active" | "renewal_due" | "grace" | "expired";
  end_date: string | null;
  grace_ends_at: string | null;
  days_until_end: number | null;
  grace_days_left: number | null;
}

export interface Sender {
  id: string | null;
  brand_id: string | null;
  channel: string;
  type: "sms" | "whatsapp";
  sender: string;
  label: string;
  is_default: boolean;
  is_usable: boolean;
  status: string;
  subscription: WhatsAppSubscription | null;
  created_at: string | null;
  updated_at: string | null;
}

// ── Pricing ──

export interface PricingParams {
  country?: string;
}

export interface PricingEntry {
  channel: string;
  country: string;
  price: number;
  currency: string;
  unit: string;
}

// ── Webhooks ──

export interface ListWebhookLogsParams {
  limit?: number;
  page?: number;
  status?: "succeeded" | "failed";
  message_id?: string;
}

export interface WebhookLog {
  id: string;
  api_key_id: string;
  message_id: string | null;
  event: string;
  webhook_url: string;
  payload: unknown;
  status: string;
  attempts: number;
  response_status: number | null;
  response_body: string | null;
  error: string | null;
  delivered_at: string | null;
  created_at: string;
}

export interface ListWebhookLogsResponse {
  data: WebhookLog[];
  pagination: Pagination;
}

export interface RetryWebhookResponse {
  success: boolean;
  retried_from: string;
  data: WebhookLog | null;
}

// ── Verify ──

export interface SendCodeParams {
  phone_number: string;
  brand_id?: string;
  channel?: Channel;
  code_length?: number;
  expiry?: number;
  locale?: "en-us" | "bn-bd";
}

export interface SendCodeResponse {
  request_id: string;
  to: string;
  channel: Channel;
  status: "pending";
  expires_in: number;
}

export interface CheckCodeParams {
  request_id: string;
  code: string;
}

export interface CheckCodeResponse {
  request_id: string;
  to: string;
  status: "verified";
  verified_at: string;
}

// ── Error response shapes ──

export interface ApiErrorBody {
  error: string;
  message?: string;
  details?: Record<string, string[]>;
  required?: number;
  available?: number;
  retry_after?: number;
}
