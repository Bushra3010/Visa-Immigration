"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import { crmAudit, crmAuthorize, dbErrorMessage, DENIED, INVALID } from "../auth";

/**
 * Website intake queue (Change Brief §5 "CRM rule"): submissions that could
 * not be written to the CRM automatically. Staff either turn one into a lead
 * or close it with a note (e.g. a duplicate already handled by phone).
 */

const SOURCE: Record<string, string> = { eligibility_form: "eligibility_form", consultation: "consultation", enquiry: "enquiry" };

export async function convertIntakeFailure(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("leads.create");
  if (!viewer) return DENIED;
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return INVALID;

  const supabase = await createClient();
  const { data: row } = await supabase.from("lead_intake_failures").select("*").eq("id", id.data).is("resolved_at", null).maybeSingle();
  if (!row) return { status: "error", message: "This submission was already handled." };
  if (!row.full_name || !row.mobile) return { status: "error", message: "The submission has no name or mobile — add the lead by hand and close this alert." };

  const submission = (row.payload?.submission ?? {}) as Record<string, unknown>;
  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const v = k.split(".").reduce<unknown>((o, p) => (o && typeof o === "object" ? (o as Record<string, unknown>)[p] : undefined), submission);
      if (typeof v === "string" && v) return v;
    }
    return null;
  };

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      full_name: row.full_name,
      email: row.email,
      mobile: row.mobile,
      destination_country: pick("destination.preferredCountry", "country"),
      visa_type: pick("visaType"),
      nationality: pick("personal.nationality"),
      country_of_residence: pick("personal.countryOfResidence"),
      source: SOURCE[row.form] ?? "website",
      source_page: row.source_page,
      utm: row.payload?.utm ?? {},
      assessment: { ...submission, recoveredFrom: row.code },
      created_by: viewer.id,
    })
    .select("id, code")
    .single();
  if (error || !lead) return { status: "error", message: dbErrorMessage(error) };

  await supabase
    .from("lead_intake_failures")
    .update({ resolved_at: new Date().toISOString(), resolved_by: viewer.id, resolved_lead_id: lead.id, resolution_note: `Converted to ${lead.code}` })
    .eq("id", row.id);
  await crmAudit(viewer, "intake_converted", "leads", lead.id, { intake: row.code });
  revalidatePath("/crm/intake");
  return { status: "success", message: `Created lead ${lead.code}.` };
}

export async function closeIntakeFailure(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("leads.create");
  if (!viewer) return DENIED;
  const parsed = z.object({ id: z.uuid(), reason: z.string().trim().min(3).max(500) }).safeParse({ id: formData.get("id"), reason: formData.get("reason") });
  if (!parsed.success) return { status: "error", message: "Add a short note explaining how this was handled." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("lead_intake_failures")
    .update({ resolved_at: new Date().toISOString(), resolved_by: viewer.id, resolution_note: parsed.data.reason })
    .eq("id", parsed.data.id)
    .is("resolved_at", null);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, "intake_closed", "leads", null, { intake: parsed.data.id, note: parsed.data.reason });
  revalidatePath("/crm/intake");
  return { status: "success", message: "Alert closed." };
}
