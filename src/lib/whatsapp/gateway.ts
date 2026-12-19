import "server-only";

/**
 * Client for the WhatsApp gateway service (whatsapp-gateway/, built on
 * Baileys). The gateway holds the WhatsApp Web session; the CRM only talks to
 * it over HTTPS with a shared token. Linking uses WhatsApp's "link with phone
 * number" pairing code, so nobody has to scan a QR code.
 *
 * Env: WHATSAPP_GATEWAY_URL, WHATSAPP_GATEWAY_TOKEN (CRM → gateway) and
 * WHATSAPP_WEBHOOK_SECRET (gateway → CRM webhook).
 */

export type GatewayStatus = {
  state: "disconnected" | "connecting" | "pairing" | "open";
  phone: string | null;
  name: string | null;
  pairingCode: string | null;
  pairingExpiresAt: string | null;
  lastError: string | null;
};

export function isWhatsAppConfigured() {
  return Boolean(process.env.WHATSAPP_GATEWAY_URL && process.env.WHATSAPP_GATEWAY_TOKEN);
}

async function call<T>(path: string, init?: { method?: string; body?: unknown; timeoutMs?: number }): Promise<T> {
  const base = process.env.WHATSAPP_GATEWAY_URL;
  const token = process.env.WHATSAPP_GATEWAY_TOKEN;
  if (!base || !token) throw new Error("WhatsApp gateway is not configured (WHATSAPP_GATEWAY_URL / WHATSAPP_GATEWAY_TOKEN)");
  const res = await fetch(`${base.replace(/\/$/, "")}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(init?.timeoutMs ?? 15_000),
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error ?? `WhatsApp gateway error ${res.status}`);
  return json;
}

export const whatsappGateway = {
  status: () => call<GatewayStatus>("/status", { timeoutMs: 6_000 }),
  /** Starts linking and returns the 8-character code to enter in WhatsApp → Linked devices → Link with phone number. */
  pair: (phone: string) => call<{ code: string; expiresAt: string }>("/pair", { method: "POST", body: { phone }, timeoutMs: 45_000 }),
  logout: () => call<{ ok: true }>("/logout", { method: "POST" }),
  sendText: (to: string, text: string) => call<{ id: string; to: string }>("/send", { method: "POST", body: { to, text } }),
};
