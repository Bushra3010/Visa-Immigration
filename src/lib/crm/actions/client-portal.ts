"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/lib/forms";
import { rateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { crmAudit } from "../auth";
import { clientAccess, clientDocuments } from "../client-access";
import { completedSections, MAX_CLIENT_DOCUMENTS, parseSection, PROFILE_SECTIONS, recordUpdates, REQUIRED_DOCUMENTS, sectionByKey, STAFF_DOCUMENTS } from "../client-profile";
import { getCrmConfig } from "../config";
import { istToday } from "../dates";
import { removePrivateFiles, storePrivateFile } from "../files";

/**
 * Actions behind the public /client/<token> page. There is no session: every
 * call re-checks the token, and only ever touches that token's own customer.
 */

const CLOSED: FormState = { status: "error", message: "This link is no longer active. Please ask us for a new one." };
const BUSY: FormState = { status: "error", message: "Too many requests. Please wait a few minutes and try again." };
const FAILED: FormState = { status: "error", message: "We couldn't save that just now. Please try again." };

async function openLink(formData: FormData, { allowSubmitted = false } = {}) {
  const token = formData.get("token");
  const access = await clientAccess(token);
  if (!access || access.expired || access.status === "revoked" || (access.status === "submitted" && !allowSubmitted)) return null;
  return { access, path: `/client/${token as string}` };
}

export async function saveClientSection(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit("client-profile", 120, 10 * 60_000)).ok) return BUSY;
  const link = await openLink(formData);
  if (!link) return CLOSED;
  const section = sectionByKey.get(String(formData.get("section")));
  if (!section) return FAILED;
  const parsed = parseSection(section, Object.fromEntries(formData), istToday());
  if (!parsed.ok) return { status: "error", message: "Please check the highlighted fields.", fieldErrors: parsed.errors };

  const { error, count } = await createAdminClient()
    .from("crm_client_profiles")
    .update({ data: { ...link.access.data, [section.key]: parsed.values }, last_saved_at: new Date().toISOString() }, { count: "exact" })
    .eq("id", link.access.id)
    .eq("status", "active");
  if (error) {
    console.error("Client profile save failed", error);
    return FAILED;
  }
  if (!count) return CLOSED;
  revalidatePath(link.path);
  return { status: "success", message: "Saved." };
}

export async function uploadClientDocument(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit("client-upload", 60, 10 * 60_000)).ok) return BUSY;
  // Stays open after submission so clients can replace rejected files or send extra ones.
  const link = await openLink(formData, { allowSubmitted: true });
  if (!link) return CLOSED;
  const { customer } = link.access;
  const config = await getCrmConfig();
  const type = config.options.document_type.find((o) => o.is_active && o.key === formData.get("doc_type") && !STAFF_DOCUMENTS.includes(o.key));
  if (!type) return { status: "error", message: "Choose a document type." };
  if ((await clientDocuments(customer.id)).length >= MAX_CLIENT_DOCUMENTS) return { status: "error", message: "You've reached the file limit. Please contact us to send more." };

  const stored = await storePrivateFile(formData.get("file"), `customers/${customer.id}`, { required: true });
  if (!stored.ok || !stored.file) return { status: "error", message: stored.ok ? "Upload failed. Please try again." : stored.error };
  const db = createAdminClient();
  const { data: doc, error } = await db
    .from("crm_documents")
    .insert({
      customer_id: customer.id, lead_id: customer.lead_id, doc_type: type.key, storage_path: stored.file.path, file_name: stored.file.name,
      mime_type: stored.file.mime, size_bytes: stored.file.size, uploaded_by: null,
    })
    .select("id")
    .single();
  if (error || !doc) {
    console.error("Client document insert failed", error);
    await removePrivateFiles([stored.file.path]);
    return FAILED;
  }
  await Promise.all([
    db.from("crm_lead_history").insert({ lead_id: customer.lead_id, event: "document", note: `Client uploaded ${type.label} through the profile link` }),
    crmAudit(null, "document.client_uploaded", "documents", doc.id, { customer: customer.code, doc_type: type.key, file: stored.file.name }),
  ]);
  revalidatePath(link.path);
  return { status: "success", message: `${type.label} uploaded.` };
}

/** Clients can take back their own upload until staff have reviewed it. */
export async function removeClientDocument(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit("client-upload", 60, 10 * 60_000)).ok) return BUSY;
  const link = await openLink(formData);
  if (!link) return CLOSED;
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return FAILED;
  const { data: doc, error } = await createAdminClient()
    .from("crm_documents")
    .delete()
    .eq("id", id.data)
    .eq("customer_id", link.access.customer_id)
    .is("uploaded_by", null)
    .eq("status", "pending")
    .select("id, storage_path, file_name, doc_type")
    .maybeSingle();
  if (error || !doc) return { status: "error", message: "This file has already been reviewed, so it can't be removed." };
  await removePrivateFiles([doc.storage_path]);
  await crmAudit(null, "document.client_removed", "documents", doc.id, { customer: link.access.customer.code, doc_type: doc.doc_type, file: doc.file_name });
  revalidatePath(link.path);
  return { status: "success", message: "File removed." };
}

export async function submitClientProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit("client-profile", 120, 10 * 60_000)).ok) return BUSY;
  const link = await openLink(formData);
  if (!link) return CLOSED;
  const { access } = link;
  const { customer } = access;

  const done = completedSections(access.data, istToday());
  const missing = PROFILE_SECTIONS.filter((s) => !done.includes(s.key)).map((s) => s.title);
  const [config, docs] = await Promise.all([getCrmConfig(), clientDocuments(customer.id)]);
  for (const key of REQUIRED_DOCUMENTS) {
    const type = config.options.document_type.find((o) => o.key === key && o.is_active);
    if (type && !docs.some((d) => d.doc_type === key && d.status !== "rejected")) missing.push(`${type.label} (document)`);
  }
  if (missing.length) return { status: "error", message: `Still to complete: ${missing.join(", ")}.` };

  const name = String(formData.get("declaration_name") ?? "").trim().slice(0, 120);
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.declaration_name = "Type your full name";
  if (formData.get("declaration") !== "on") fieldErrors.declaration = "Please confirm the declaration";
  if (Object.keys(fieldErrors).length) return { status: "error", message: "Please confirm the declaration to submit.", fieldErrors };

  const db = createAdminClient();
  const now = new Date().toISOString();
  const { error, count } = await db
    .from("crm_client_profiles")
    .update({ status: "submitted", submitted_at: now, declaration: { name, accepted_at: now } }, { count: "exact" })
    .eq("id", access.id)
    .eq("status", "active");
  if (error) {
    console.error("Client profile submit failed", error);
    return FAILED;
  }
  if (!count) return CLOSED;

  // The profile is safely stored now; a problem below must not show the client an error.
  try {
    const { data: lead } = await db.from("leads").select("*").eq("id", customer.lead_id).maybeSingle();
    const updates = recordUpdates(access.data, customer, lead);
    const owner = [customer.consultant_id, access.created_by].find((id) => id && config.staff.some((s) => s.id === id && s.is_active && s.crm_active));
    const results = await Promise.all([
      Object.keys(updates.customer).length ? db.from("crm_customers").update(updates.customer).eq("id", customer.id) : null,
      Object.keys(updates.lead).length ? db.from("leads").update(updates.lead).eq("id", customer.lead_id) : null,
      db.from("crm_lead_history").insert({ lead_id: customer.lead_id, event: "document", note: "Client submitted their profile" }),
      // A task due now, so it shows in the consultant's follow-ups and bell count.
      owner
        ? db.from("crm_follow_ups").insert({
            lead_id: customer.lead_id, customer_id: customer.id, assigned_to: owner, type: "task", due_at: now,
            title: `Review client profile: ${customer.full_name}`.slice(0, 200), notes: "The client submitted their profile and documents through the profile link.",
          })
        : null,
    ]);
    for (const r of results) if (r?.error) console.error("Client profile follow-up write failed", r.error);
    await crmAudit(null, "client_profile.submitted", "customers", customer.id, { customer: customer.code, filled: { customer: Object.keys(updates.customer), lead: Object.keys(updates.lead) } });
  } catch (err) {
    console.error("Client profile post-submit steps failed", err);
  }
  revalidatePath(link.path);
  return { status: "success", message: "Profile submitted." };
}
