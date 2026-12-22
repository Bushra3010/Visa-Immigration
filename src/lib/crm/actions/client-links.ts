"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import { can, crmAudit, crmAuthorize, dbErrorMessage, DENIED, FAILED } from "../auth";
import { clientProfileMessage, clientProfileUrl, LINK_VALID_DAYS } from "../client-profile";
import { getCrmConfig } from "../config";
import { sendWhatsAppText } from "../whatsapp";

async function linkManager() {
  const viewer = await crmAuthorize("customers.view");
  return viewer && (can(viewer, "customers.edit") || can(viewer, "customers.create")) ? viewer : null;
}

/**
 * create: first link for a customer. reopen: same link, editable for another
 * 30 days. replace: new link, the old one stops working. Answers are kept.
 */
export async function issueClientLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await linkManager();
  if (!viewer) return DENIED;
  const parsed = z.object({ customer_id: z.uuid(), mode: z.enum(["create", "reopen", "replace"]) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return FAILED;
  const { customer_id, mode } = parsed.data;
  const supabase = await createClient();
  const { data: c } = await supabase.from("crm_customers").select("id, code").eq("id", customer_id).maybeSingle();
  if (!c) return DENIED;

  const token = randomBytes(32).toString("hex");
  const expires_at = new Date(Date.now() + LINK_VALID_DAYS * 86_400_000).toISOString();
  if (mode === "create") {
    const { error } = await supabase.from("crm_client_profiles").insert({ customer_id, token, expires_at, created_by: viewer.id });
    if (error) return { status: "error", message: error.code === "23505" ? "This customer already has a profile link. Refresh the page." : dbErrorMessage(error) };
  } else {
    const { error, count } = await supabase
      .from("crm_client_profiles")
      .update({ status: "active", expires_at, ...(mode === "replace" ? { token } : {}) }, { count: "exact" })
      .eq("customer_id", customer_id);
    if (error) return { status: "error", message: dbErrorMessage(error) };
    if (!count) return DENIED;
  }
  await crmAudit(viewer, `client_profile.link_${mode}`, "customers", customer_id, { customer: c.code });
  revalidatePath(`/crm/customers/${customer_id}`);
  return { status: "success", message: { create: "Client link created.", reopen: "The client can edit the profile again.", replace: "New link created. The old one no longer works." }[mode] };
}

export async function revokeClientLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await linkManager();
  if (!viewer) return DENIED;
  const id = z.uuid().safeParse(formData.get("customer_id"));
  if (!id.success) return FAILED;
  const supabase = await createClient();
  const { error, count } = await supabase.from("crm_client_profiles").update({ status: "revoked" }, { count: "exact" }).eq("customer_id", id.data);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  if (!count) return DENIED;
  await crmAudit(viewer, "client_profile.link_revoked", "customers", id.data);
  revalidatePath(`/crm/customers/${id.data}`);
  return { status: "success", message: "Link turned off." };
}

/** Sends the link through the company's connected WhatsApp number. */
export async function sendClientLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await linkManager();
  if (!viewer || !can(viewer, "whatsapp.create")) return DENIED;
  const id = z.uuid().safeParse(formData.get("customer_id"));
  if (!id.success) return FAILED;
  const supabase = await createClient();
  const [{ data: c }, { data: profile }, config] = await Promise.all([
    supabase.from("crm_customers").select("id, full_name, mobile, whatsapp").eq("id", id.data).maybeSingle(),
    supabase.from("crm_client_profiles").select("token, status, expires_at").eq("customer_id", id.data).maybeSingle(),
    getCrmConfig(),
  ]);
  if (!c || !profile) return DENIED;
  if (profile.status === "revoked" || new Date(profile.expires_at) < new Date()) return { status: "error", message: "This link isn't active. Create a new one first." };
  const to = c.whatsapp || c.mobile;
  if (!to) return { status: "error", message: "No WhatsApp or mobile number on file." };
  const sent = await sendWhatsAppText({ to, customerId: c.id, sentBy: viewer.id, text: clientProfileMessage(c.full_name, config.company.name, clientProfileUrl(env.siteUrl, profile.token)) });
  if (!sent.ok) return { status: "error", message: `WhatsApp failed: ${sent.error}` };
  await crmAudit(viewer, "client_profile.link_sent", "customers", c.id, { channel: "whatsapp" });
  revalidatePath(`/crm/customers/${c.id}`);
  return { status: "success", message: "Link sent on WhatsApp." };
}
