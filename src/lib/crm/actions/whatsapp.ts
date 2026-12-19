"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrorsFrom, type FormState } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import { whatsappGateway } from "@/lib/whatsapp/gateway";
import { crmAudit, crmAuthorize, DENIED, INVALID } from "../auth";
import { waNumber } from "../billing";
import { formValues, optText } from "../schemas";
import { sendWhatsAppText } from "../whatsapp";

export async function sendWhatsAppMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("whatsapp.create");
  if (!viewer) return DENIED;
  const parsed = z.object({
    lead_id: z.uuid().optional(), customer_id: z.uuid().optional(), phone: optText(30),
    text: z.string({ error: "Type a message" }).trim().min(1, "Type a message").max(4000),
  }).safeParse(formValues(formData, ["lead_id", "customer_id", "phone", "text"]));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();

  // The record must be visible to the sender (RLS); its number is used unless one is given.
  let to = d.phone ?? null;
  let leadId: string | null = null;
  let customerId: string | null = null;
  if (d.customer_id) {
    const { data: c } = await supabase.from("crm_customers").select("id, lead_id, whatsapp, mobile").eq("id", d.customer_id).maybeSingle();
    if (!c) return DENIED;
    customerId = c.id; leadId = c.lead_id; to ??= c.whatsapp || c.mobile;
  } else if (d.lead_id) {
    const { data: l } = await supabase.from("leads").select("id, whatsapp, mobile").eq("id", d.lead_id).maybeSingle();
    if (!l) return DENIED;
    leadId = l.id; to ??= l.whatsapp || l.mobile;
  } else if (!viewer.isSuper && viewer.scope !== "all") {
    // Free-form numbers are for users who can see every conversation.
    return DENIED;
  }
  if (!to || !waNumber(to)) return { status: "error", fieldErrors: { phone: "No valid WhatsApp number" }, message: "This record has no valid WhatsApp / mobile number." };

  const res = await sendWhatsAppText({ to, text: d.text, leadId, customerId, sentBy: viewer.id });
  if (leadId) revalidatePath(`/crm/leads/${leadId}`);
  if (customerId) revalidatePath(`/crm/customers/${customerId}`);
  revalidatePath("/crm/whatsapp");
  if (!res.ok) return { status: "error", message: `WhatsApp message not sent: ${res.error}` };
  return { status: "success", message: "WhatsApp message sent." };
}

export async function pairWhatsApp(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("whatsapp.edit");
  if (!viewer) return DENIED;
  const phone = waNumber(String(formData.get("phone") ?? ""));
  if (!phone) return { status: "error", fieldErrors: { phone: "Enter the business WhatsApp number with country code" } };
  try {
    const res = await whatsappGateway.pair(phone);
    await crmAudit(viewer, "whatsapp.pairing_requested", "whatsapp", null, { phone });
    return { status: "success", message: "Pairing code ready — enter it on the phone.", data: res };
  } catch (err) {
    return { status: "error", message: err instanceof Error ? err.message : "Couldn't reach the WhatsApp gateway." };
  }
}

export async function logoutWhatsApp(): Promise<FormState> {
  const viewer = await crmAuthorize("whatsapp.edit");
  if (!viewer) return DENIED;
  try {
    await whatsappGateway.logout();
  } catch (err) {
    return { status: "error", message: err instanceof Error ? err.message : "Couldn't reach the WhatsApp gateway." };
  }
  await crmAudit(viewer, "whatsapp.disconnected", "whatsapp", null);
  revalidatePath("/crm/whatsapp");
  return { status: "success", message: "WhatsApp disconnected." };
}
