"use server";

import { redirect } from "next/navigation";
import { mockPaymentsAllowed } from "@/lib/payments/payment-links";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordLinkPayment } from "../payment-links";

/** Test mode only: simulates the gateway confirming a payment-link payment. */
export async function completeMockLinkPayment(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{64}$/.test(token)) redirect("/");
  if (!mockPaymentsAllowed()) redirect(`/pay/${token}?error=disabled`);
  const { data: link } = await createAdminClient().from("crm_payment_links").select("id, gateway, status, expires_at").eq("token", token).maybeSingle();
  if (!link || link.gateway !== "mock" || link.status !== "active" || (link.expires_at && new Date(link.expires_at) < new Date())) redirect(`/pay/${token}`);
  await recordLinkPayment(link.id, { transactionRef: `mock_pay_${crypto.randomUUID().slice(0, 12)}`, method: "test" });
  redirect(`/pay/${token}?paid=1`);
}
