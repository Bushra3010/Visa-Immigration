import "server-only";
import { notify } from "@/lib/notifications";
import { createAdminClient } from "@/lib/supabase/admin";
import { crmAudit } from "./auth";
import { istToday } from "./dates";

/**
 * Turns a paid payment link into a customer receipt (crm_payments row).
 * Idempotent: the link is claimed atomically (active → paid) first, so
 * repeated gateway webhooks or double clicks record the payment once.
 */
export async function recordLinkPayment(linkId: string, opts: { transactionRef: string; method?: string | null }) {
  const db = createAdminClient();
  const { data: link } = await db
    .from("crm_payment_links")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", linkId)
    .eq("status", "active")
    .select("id, code, customer_id, installment_id, amount, gateway, created_by, purpose")
    .maybeSingle();
  if (!link) return { ok: false as const, reason: "already_processed" };

  const { data: customer } = await db.from("crm_customers").select("id, code, full_name, email, mobile, whatsapp, amount_received, balance").eq("id", link.customer_id).maybeSingle();
  if (!customer) return { ok: false as const, reason: "customer_missing" };
  const amount = Number(link.amount);
  const type = Number(customer.amount_received) <= 0 ? (amount >= Number(customer.balance) ? "final" : "advance") : amount >= Number(customer.balance) ? "final" : "installment";

  const { data: payment, error } = await db
    .from("crm_payments")
    .insert({
      customer_id: link.customer_id,
      payment_type: type,
      amount,
      paid_on: istToday(),
      payment_mode: "online_gateway",
      transaction_ref: opts.transactionRef.slice(0, 120),
      notes: `Online payment (${link.gateway}${opts.method ? ` · ${opts.method}` : ""}) via link ${link.code}${link.purpose ? ` — ${link.purpose}` : ""}`.slice(0, 1000),
      created_by: link.created_by,
    })
    .select("id, code")
    .single();

  if (error || !payment) {
    if (error?.code === "23505") {
      // Already recorded under this transaction reference (e.g. entered manually).
      const { data: existing } = await db.from("crm_payments").select("id").eq("customer_id", link.customer_id).ilike("transaction_ref", opts.transactionRef).maybeSingle();
      await db.from("crm_payment_links").update({ payment_id: existing?.id ?? null }).eq("id", link.id);
      return { ok: true as const, paymentId: existing?.id ?? null };
    }
    await db.from("crm_payment_links").update({ status: "active", paid_at: null }).eq("id", link.id);
    console.error("Recording online payment failed", error);
    return { ok: false as const, reason: "insert_failed" };
  }

  await db.from("crm_payment_links").update({ payment_id: payment.id }).eq("id", link.id);
  await crmAudit(null, "payment.online_received", "payments", payment.id, { link: link.code, receipt: payment.code, amount, transaction_ref: opts.transactionRef, gateway: link.gateway });
  await notify({
    template: "payment_confirmed",
    email: customer.email ?? undefined,
    mobile: customer.whatsapp || customer.mobile || undefined,
    payload: { name: customer.full_name, amount, receipt: payment.code, customer_code: customer.code },
  });
  return { ok: true as const, paymentId: payment.id };
}
