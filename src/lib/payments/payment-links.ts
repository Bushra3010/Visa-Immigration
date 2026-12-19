import "server-only";

/**
 * Hosted payment links for CRM customers (online payment). Selected by
 * CRM_PAYMENT_GATEWAY (falls back to PAYMENT_GATEWAY): "razorpay" or "mock".
 *
 * razorpay: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET.
 *   Webhook URL: <site>/api/payments/razorpay/webhook, event payment_link.paid.
 * mock: the /pay/<token> page offers a "simulate payment" button that records
 *   a real receipt, so it is off in production builds unless
 *   ALLOW_MOCK_PAYMENT_LINKS=true; DISABLE_MOCK_PAYMENTS=true always turns it off.
 */

export type LinkInput = {
  amount: number;
  currency: string;
  reference: string;
  description: string;
  customer: { name: string; email?: string | null; mobile?: string | null };
  callbackUrl: string;
  expiresAt?: Date;
};
export type CreatedLink = { gatewayRef: string; url: string | null };

export interface PaymentLinkGateway {
  readonly id: "razorpay" | "mock";
  createLink(input: LinkInput): Promise<CreatedLink>;
  cancelLink(gatewayRef: string): Promise<void>;
}

class MockLinks implements PaymentLinkGateway {
  readonly id = "mock" as const;
  async createLink() {
    return { gatewayRef: `mock_plink_${crypto.randomUUID().slice(0, 12)}`, url: null };
  }
  async cancelLink() {}
}

class RazorpayLinks implements PaymentLinkGateway {
  readonly id = "razorpay" as const;
  constructor(private keyId: string, private keySecret: string) {}

  private async call(path: string, body?: unknown) {
    const res = await fetch(`https://api.razorpay.com/v1${path}`, {
      method: "POST",
      headers: { Authorization: `Basic ${btoa(`${this.keyId}:${this.keySecret}`)}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; short_url?: string; error?: { description?: string } };
    if (!res.ok) throw new Error(json.error?.description ?? `Razorpay error ${res.status}`);
    return json;
  }

  async createLink(input: LinkInput) {
    const contact = input.customer.mobile?.replace(/[^\d+]/g, "") || undefined;
    const link = await this.call("/payment_links", {
      amount: Math.round(input.amount * 100),
      currency: input.currency,
      accept_partial: false,
      reference_id: input.reference,
      description: input.description.slice(0, 2048),
      customer: { name: input.customer.name, email: input.customer.email ?? undefined, contact },
      notify: { sms: false, email: false },
      reminder_enable: true,
      callback_url: input.callbackUrl,
      callback_method: "get",
      ...(input.expiresAt ? { expire_by: Math.floor(input.expiresAt.getTime() / 1000) } : {}),
    });
    if (!link.id) throw new Error("Razorpay did not return a payment link");
    return { gatewayRef: link.id, url: link.short_url ?? null };
  }

  async cancelLink(gatewayRef: string) {
    await this.call(`/payment_links/${encodeURIComponent(gatewayRef)}/cancel`);
  }
}

export function paymentLinkGatewayId() {
  return (process.env.CRM_PAYMENT_GATEWAY ?? process.env.PAYMENT_GATEWAY ?? "mock") as string;
}

export function getPaymentLinkGateway(): PaymentLinkGateway {
  const id = paymentLinkGatewayId();
  if (id === "razorpay") {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) throw new Error("Razorpay is selected but RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set");
    return new RazorpayLinks(keyId, secret);
  }
  if (id === "mock") {
    if (!mockLinksEnabled()) throw new Error("No online payment gateway is configured. Set CRM_PAYMENT_GATEWAY=razorpay with the Razorpay keys.");
    return new MockLinks();
  }
  throw new Error(`Payment gateway "${id}" is not supported for payment links`);
}

// Anyone holding a mock link can "pay" it and create a receipt, so test mode
// is for development only unless explicitly allowed (e.g. a staging site).
function mockLinksEnabled() {
  if (process.env.DISABLE_MOCK_PAYMENTS === "true") return false;
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_MOCK_PAYMENT_LINKS === "true";
}

export function mockPaymentsAllowed() {
  return paymentLinkGatewayId() === "mock" && mockLinksEnabled();
}

export async function hmacSha256Hex(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time check of an HMAC-SHA256 hex signature (Razorpay webhooks and payment-link callbacks). */
export async function verifyRazorpaySignature(payload: string, signature: string | null | undefined, secret: string | undefined) {
  if (!signature || !secret) return false;
  const expected = await hmacSha256Hex(secret, payload);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}
