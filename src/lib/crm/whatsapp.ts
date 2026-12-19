import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { whatsappGateway } from "@/lib/whatsapp/gateway";
import { waNumber } from "./billing";

/**
 * Sends a WhatsApp text through the gateway and records it in the CRM inbox
 * (crm_whatsapp_messages). Callers authorize first; the insert uses the
 * service role because staff have no direct write access to message history.
 */
export async function sendWhatsAppText(opts: { to: string; text: string; leadId?: string | null; customerId?: string | null; sentBy?: string | null }) {
  const phone = waNumber(opts.to);
  if (!phone) return { ok: false as const, error: "Enter a valid WhatsApp number with country code." };
  const db = createAdminClient();
  let leadId = opts.leadId ?? null;
  let customerId = opts.customerId ?? null;
  if (!leadId && !customerId) {
    const { data } = await db.rpc("crm_match_phone", { p_phone: phone });
    const m = (data as { lead_id: string | null; customer_id: string | null }[] | null)?.[0];
    leadId = m?.lead_id ?? null;
    customerId = m?.customer_id ?? null;
  }
  try {
    const sent = await whatsappGateway.sendText(phone, opts.text);
    // Upsert: the gateway's own echo of this message may have been stored first.
    await db.from("crm_whatsapp_messages").upsert({
      wa_id: sent.id, direction: "out", phone, lead_id: leadId, customer_id: customerId, body: opts.text, status: "sent", sent_by: opts.sentBy ?? null,
    }, { onConflict: "wa_id" });
    return { ok: true as const, id: sent.id };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    await db.from("crm_whatsapp_messages").insert({
      direction: "out", phone, lead_id: leadId, customer_id: customerId, body: opts.text, status: "failed", error: error.slice(0, 500), sent_by: opts.sentBy ?? null,
    });
    return { ok: false as const, error };
  }
}

/** Quick-reply templates offered in the CRM composer. */
export function whatsappTemplates(ctx: { name: string; company: string; customerCode?: string | null; balance?: string | null }) {
  const first = ctx.name.split(" ")[0] || ctx.name;
  return [
    { key: "greeting", label: "Greeting", text: `Hello ${first}, this is ${ctx.company}. How can we help you with your visa application?` },
    { key: "documents", label: "Documents reminder", text: `Hello ${first}, a gentle reminder to share the pending documents for your visa file so we can proceed. Thank you — ${ctx.company}` },
    { key: "appointment", label: "Appointment", text: `Hello ${first}, your appointment has been scheduled. We'll share the date, time and checklist shortly. — ${ctx.company}` },
    ...(ctx.balance ? [{ key: "payment", label: "Payment reminder", text: `Hello ${first}, a friendly reminder that ${ctx.balance} is due on your file${ctx.customerCode ? ` (${ctx.customerCode})` : ""}. Reply here for payment options. — ${ctx.company}` }] : []),
  ];
}
