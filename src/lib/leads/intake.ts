import "server-only";
import { z } from "zod";
import { notifyInApp } from "@/lib/notifications";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Website → CRM lead intake (Change Brief §4, §5).
 *
 * Every website submission either lands in public.leads (which is the CRM
 * pipeline) or is written to public.lead_intake_failures with its full payload
 * and an in-app alert to CRM administrators. If even that write fails, the
 * submission is logged to the server log with a searchable tag. No silent loss.
 */

type Admin = ReturnType<typeof createAdminClient>;

/** Lead statuses after which a new enquiry should open a fresh lead. */
const CLOSED_STATUSES = "(approved,rejected,closed)";

/** Where the visitor came from — sent by <Attribution /> in every public form. */
export type Attribution = { sourcePage?: string; utm: Record<string, string> };

const attributionSchema = z.object({
  source_page: z.string().trim().max(500).optional(),
  utm: z.string().max(2000).optional(),
});

export function readAttribution(formData: FormData): Attribution {
  const parsed = attributionSchema.safeParse({
    source_page: formData.get("source_page") ?? undefined,
    utm: formData.get("utm") ?? undefined,
  });
  if (!parsed.success) return { utm: {} };
  let utm: Record<string, string> = {};
  try {
    const raw = JSON.parse(parsed.data.utm ?? "{}");
    utm = Object.fromEntries(
      Object.entries(raw ?? {})
        .filter(([k, v]) => /^utm_[a-z]+$|^gclid$|^fbclid$/.test(k) && typeof v === "string")
        .map(([k, v]) => [k, String(v).slice(0, 200)]),
    );
  } catch {
    /* ignore malformed attribution */
  }
  return { sourcePage: parsed.data.source_page || undefined, utm };
}

/** Runs a Supabase write, retrying once after a short pause on failure. */
export async function withRetry<T extends { error: unknown }>(op: () => PromiseLike<T>, attempts = 2): Promise<T> {
  let result = await op();
  for (let i = 1; i < attempts && result.error; i++) {
    await new Promise((r) => setTimeout(r, 400 * i));
    result = await op();
  }
  return result;
}

export type IntakeLead = { id: string; code: string; assigned_counsellor_id: string | null; status: string; converted_at: string | null; created: boolean };

type LeadFields = Record<string, unknown> & { full_name: string; email: string; mobile: string };

/**
 * Creates a lead, or updates the most recent open lead for the same email
 * (duplicate handling): new non-empty fields overwrite, the submission is
 * logged as a lead activity, and `assessment` is merged rather than replaced.
 */
export async function upsertWebsiteLead(
  supabase: Admin,
  opts: { fields: LeadFields; source: string; attribution: Attribution; activity: string },
): Promise<{ lead: IntakeLead } | { error: string }> {
  const email = opts.fields.email.toLowerCase();
  const { data: existing } = await supabase
    .from("leads")
    .select("id, code, assigned_counsellor_id, status, converted_at, assessment, source_page, utm")
    .eq("email", email)
    .not("status", "in", CLOSED_STATUSES)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const updates = Object.fromEntries(
      Object.entries(opts.fields).filter(([k, v]) => k !== "assessment" && v !== undefined && v !== null && v !== ""),
    );
    const assessment = opts.fields.assessment
      ? { ...(existing.assessment as Record<string, unknown>), ...(opts.fields.assessment as Record<string, unknown>) }
      : existing.assessment;
    const { error } = await withRetry(() =>
      supabase
        .from("leads")
        .update({
          ...updates,
          email,
          assessment,
          source_page: existing.source_page ?? opts.attribution.sourcePage ?? null,
          utm: Object.keys(existing.utm ?? {}).length ? existing.utm : opts.attribution.utm,
        })
        .eq("id", existing.id),
    );
    if (error) return { error: error.message };
    const { error: actErr } = await supabase.from("lead_activities").insert({
      lead_id: existing.id,
      kind: "website_submission",
      body: opts.activity,
      metadata: { source: opts.source, source_page: opts.attribution.sourcePage ?? null, utm: opts.attribution.utm },
    });
    if (actErr) console.error("Failed to log website resubmission", actErr);
    return { lead: { id: existing.id, code: existing.code, assigned_counsellor_id: existing.assigned_counsellor_id, status: existing.status, converted_at: existing.converted_at, created: false } };
  }

  const { data, error } = await withRetry(() =>
    supabase
      .from("leads")
      .insert({
        ...opts.fields,
        email,
        source: opts.source,
        source_page: opts.attribution.sourcePage ?? null,
        utm: opts.attribution.utm,
      })
      .select("id, code, assigned_counsellor_id, status, converted_at")
      .single(),
  );
  if (error || !data) return { error: error?.message ?? "insert returned no row" };
  return { lead: { ...data, created: true } };
}

/** Staff who must hear about intake failures and unassigned leads. */
async function adminRecipients(supabase: Admin): Promise<string[]> {
  const [legacy, crm] = await Promise.all([
    supabase.from("profiles").select("id").in("role", ["super_admin", "immigration_admin"]).eq("is_active", true).limit(25),
    supabase.from("profiles").select("id, role:crm_roles!profiles_crm_role_id_fkey!inner(is_super)").eq("crm_active", true).eq("is_active", true).eq("role.is_super", true).limit(25),
  ]);
  return [...new Set([...(legacy.data ?? []), ...(crm.data ?? [])].map((p) => p.id as string))];
}

/** In-app alert to every administrator. Never throws. */
export async function alertAdmins(supabase: Admin, template: "lead_intake_failed" | "lead_unassigned", payload: Record<string, unknown>) {
  try {
    const ids = await adminRecipients(supabase);
    await Promise.all(ids.map((id) => notifyInApp(id, template, payload)));
  } catch (err) {
    console.error(`[lead-intake] could not alert administrators (${template})`, err);
  }
}

/**
 * Keeps a submission that couldn't be saved as a lead. Returns the queue
 * reference to show the visitor, or null if even the queue was unreachable
 * (in which case the payload is in the server log under LEAD_INTAKE_FAILURE).
 */
export async function recordIntakeFailure(
  form: string,
  submission: { fullName?: string; email?: string; mobile?: string; payload: unknown; attribution: Attribution },
  error: string,
): Promise<string | null> {
  const row = {
    form,
    full_name: submission.fullName ?? null,
    email: submission.email?.toLowerCase() ?? null,
    mobile: submission.mobile ?? null,
    source_page: submission.attribution.sourcePage ?? null,
    payload: { submission: submission.payload, utm: submission.attribution.utm },
    error,
    attempts: 2,
  };
  try {
    const supabase = createAdminClient();
    const { data, error: qErr } = await withRetry(() => supabase.from("lead_intake_failures").insert(row).select("id, code").single());
    if (qErr || !data) throw new Error(qErr?.message ?? "queue insert returned no row");
    console.error(`[lead-intake] ${form} submission queued as ${data.code}: ${error}`);
    await alertAdmins(supabase, "lead_intake_failed", { reference: data.code, form, name: row.full_name, email: row.email, error });
    return data.code;
  } catch (queueErr) {
    // Last resort: the full submission goes to the server log so it can be recovered.
    console.error("LEAD_INTAKE_FAILURE", JSON.stringify({ ...row, queueError: String(queueErr), at: new Date().toISOString() }));
    return null;
  }
}
