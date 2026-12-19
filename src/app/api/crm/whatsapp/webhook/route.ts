import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Events pushed by the WhatsApp gateway (whatsapp-gateway/): incoming
 * messages and delivery/read receipts. Authenticated with
 * `Authorization: Bearer <WHATSAPP_WEBHOOK_SECRET>`.
 */
const event = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("message"),
    id: z.string().min(1).max(200),
    from: z.string().regex(/^[0-9]{6,15}$/),
    pushName: z.string().max(200).nullish(),
    text: z.string().max(10_000).nullish(),
    mediaType: z.string().max(40).nullish(),
    fromMe: z.boolean().optional(),
    timestamp: z.number().optional(),
  }),
  z.object({ type: z.literal("status"), id: z.string().min(1).max(200), status: z.enum(["sent", "delivered", "read", "failed"]) }),
]);
const RANK = { queued: 0, sent: 1, delivered: 2, read: 3, failed: 4, received: 0 } as const;

function authorized(header: string | null) {
  const secret = process.env.WHATSAPP_WEBHOOK_SECRET;
  if (!secret || !header?.startsWith("Bearer ")) return false;
  const got = header.slice(7);
  if (got.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}

export async function POST(request: NextRequest) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = z.object({ events: z.array(event).max(100) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  const db = createAdminClient();

  for (const e of parsed.data.events) {
    if (e.type === "message") {
      // Messages sent from the phone itself are logged as outgoing too.
      const { data: match } = await db.rpc("crm_match_phone", { p_phone: e.from });
      const m = (match as { lead_id: string | null; customer_id: string | null }[] | null)?.[0];
      const { error } = await db.from("crm_whatsapp_messages").upsert({
        wa_id: e.id, direction: e.fromMe ? "out" : "in", phone: e.from, contact_name: e.fromMe ? null : e.pushName ?? null,
        lead_id: m?.lead_id ?? null, customer_id: m?.customer_id ?? null,
        body: e.text ?? (e.mediaType ? `[${e.mediaType}]` : null), media_type: e.mediaType ?? null,
        status: e.fromMe ? "sent" : "received",
        ...(e.timestamp ? { created_at: new Date(e.timestamp * 1000).toISOString() } : {}),
      }, { onConflict: "wa_id", ignoreDuplicates: true });
      if (error) console.error("WhatsApp webhook insert failed", error);
    } else {
      const { data: row } = await db.from("crm_whatsapp_messages").select("id, status").eq("wa_id", e.id).maybeSingle();
      // Receipts can arrive out of order; never downgrade (read → delivered).
      if (row && RANK[e.status] > RANK[row.status as keyof typeof RANK]) await db.from("crm_whatsapp_messages").update({ status: e.status }).eq("id", row.id);
    }
  }
  return NextResponse.json({ ok: true });
}
