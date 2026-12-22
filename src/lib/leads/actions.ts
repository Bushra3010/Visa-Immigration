"use server";

import { getViewer } from "@/lib/auth";
import { getContent } from "@/lib/content/store";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { fieldErrorsFrom, type FormState } from "@/lib/forms";
import { notify, notifyInApp } from "@/lib/notifications";
import { rateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { landingPage } from "@/lib/seo/landing-pages";
import { PIPELINES, leadSourceFor, qualificationSummary } from "@/lib/seo/pipelines";
import { alertAdmins, readAttribution, recordIntakeFailure, upsertWebsiteLead, withRetry, type IntakeLead } from "./intake";
import { consultationSchema, eligibilitySchema, enquirySchema, landingLeadSchema, OBJECTIVE_TO_CATEGORY } from "./schemas";
import { scoreEligibility } from "./scoring";

/**
 * `queued`: the CRM write failed but the submission was kept in the intake
 * queue and administrators were alerted, so the visitor still gets a reference.
 */
type LeadResult = { reference: string; demo?: boolean; queued?: boolean };

const TOO_MANY = { status: "error", message: "Too many submissions. Please wait a few minutes and try again." } as const;
const SAVE_FAILED =
  "We couldn't save your request just now. Please try again in a moment, or call or WhatsApp us — your details are still in the form.";

function demoReference(prefix: string) {
  return `${prefix}-DEMO-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

/** Honeypot: bots fill hidden fields humans never see. */
const isBot = (formData: FormData) => Boolean(formData.get("company_website"));

/** Plain string fields of a form, echoed back on error so nothing has to be retyped. */
function echo(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
}

/** Staff alert for a new or updated lead: its counsellor, or every administrator when unassigned. */
async function alertStaff(lead: IntakeLead, template: "lead_assigned" | "consultation_counsellor_alert", payload: Record<string, unknown>) {
  if (lead.assigned_counsellor_id) return notifyInApp(lead.assigned_counsellor_id, template, payload);
  return alertAdmins(createAdminClient(), "lead_unassigned", payload);
}

export async function submitEligibility(_prev: FormState<LeadResult>, formData: FormData): Promise<FormState<LeadResult>> {
  if (isBot(formData)) return { status: "success", data: { reference: demoReference("LD") } };
  if (!(await rateLimit("eligibility", 5, 10 * 60_000)).ok) return TOO_MANY;

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("payload") ?? "{}"));
  } catch {
    return { status: "error", message: "Invalid submission." };
  }
  const parsed = eligibilitySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error) };
  }
  const input = parsed.data;
  const attribution = readAttribution(formData);
  const outcome = scoreEligibility(input);
  const visaType = OBJECTIVE_TO_CATEGORY[input.destination.objective] ?? input.destination.objective;

  if (!isSupabaseAdminConfigured()) {
    console.info("[eligibility] Supabase not configured — lead not persisted", { email: input.personal.email, outcome });
    return { status: "success", data: { reference: demoReference("LD"), demo: true } };
  }

  const viewer = await getViewer();
  const supabase = createAdminClient();
  const assessedAt = new Date().toISOString();
  const result = await upsertWebsiteLead(supabase, {
    source: "eligibility_form",
    attribution,
    activity: `Eligibility assessment submitted (preliminary score ${outcome.score}, ${outcome.status.replace(/_/g, " ")}).`,
    fields: {
      user_id: viewer?.id ?? undefined,
      full_name: input.personal.fullName,
      email: input.personal.email,
      mobile: input.personal.mobile,
      nationality: input.personal.nationality,
      country_of_residence: input.personal.countryOfResidence,
      date_of_birth: input.personal.dateOfBirth,
      destination_country: input.destination.preferredCountry,
      visa_type: visaType,
      eligibility_status: outcome.status,
      eligibility_score: outcome.score,
      priority: outcome.priority,
      assessment: { ...input, consent: { accepted: true, at: assessedAt }, assessedAt, assessmentStatus: "submitted" },
    },
  });

  if ("error" in result) {
    const queued = await recordIntakeFailure(
      "eligibility_form",
      { fullName: input.personal.fullName, email: input.personal.email, mobile: input.personal.mobile, payload: input, attribution },
      result.error,
    );
    return queued ? { status: "success", data: { reference: queued, queued: true } } : { status: "error", message: SAVE_FAILED };
  }
  const { lead } = result;

  const country = (await getContent()).countryBySlug.get(input.destination.preferredCountry)?.name ?? input.destination.preferredCountry;
  await Promise.all([
    notify({
      template: "eligibility_submitted",
      email: input.personal.email,
      userId: viewer?.id,
      payload: { name: input.personal.fullName, reference: lead.code, country },
    }),
    alertStaff(lead, "lead_assigned", { leadId: lead.id, reference: lead.code, name: input.personal.fullName, country, source: "eligibility_form" }),
  ]);

  return { status: "success", data: { reference: lead.code } };
}

const CONSULTATION_FIELDS = ["fullName", "email", "mobile", "country", "visaType", "preferredDate", "preferredTime", "consultationType", "notes"];

export async function bookConsultation(_prev: FormState<LeadResult>, formData: FormData): Promise<FormState<LeadResult>> {
  if (isBot(formData)) return { status: "success", data: { reference: demoReference("CN") } };
  const values = echo(formData, CONSULTATION_FIELDS);
  if (!(await rateLimit("consultation", 5, 10 * 60_000)).ok) return { ...TOO_MANY, values };

  const parsed = consultationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error), values };
  }
  const input = parsed.data;
  const attribution = readAttribution(formData);

  if (!isSupabaseAdminConfigured()) {
    console.info("[consultation] Supabase not configured — booking not persisted", { email: input.email });
    return { status: "success", data: { reference: demoReference("CN"), demo: true } };
  }

  const viewer = await getViewer();
  const supabase = createAdminClient();
  const email = input.email.toLowerCase();
  // Preferred time is interpreted in the business timezone (IST) until per-user timezones are added.
  const preferredAt = new Date(`${input.preferredDate}T${input.preferredTime}:00+05:30`).toISOString();
  const fail = async (error: string) => {
    const queued = await recordIntakeFailure("consultation", { fullName: input.fullName, email, mobile: input.mobile, payload: input, attribution }, error);
    return queued ? ({ status: "success", data: { reference: queued, queued: true } } as const) : ({ status: "error", message: SAVE_FAILED, values } as const);
  };

  // Attaches to the most recent open lead for this email, or creates one.
  const result = await upsertWebsiteLead(supabase, {
    source: "consultation",
    attribution,
    activity: `Consultation requested (${input.consultationType}) for ${preferredAt}.`,
    fields: {
      user_id: viewer?.id ?? undefined,
      full_name: input.fullName,
      email,
      mobile: input.mobile,
      destination_country: input.country,
      visa_type: input.visaType,
    },
  });
  if ("error" in result) return fail(result.error);
  const { lead } = result;

  const { data: consultation, error } = await withRetry(() =>
    supabase
      .from("consultations")
      .insert({
        lead_id: lead.id,
        user_id: viewer?.id ?? null,
        counsellor_id: lead.assigned_counsellor_id,
        full_name: input.fullName,
        email,
        mobile: input.mobile,
        destination_country: input.country,
        visa_type: input.visaType,
        preferred_at: preferredAt,
        consultation_type: input.consultationType,
        notes: input.notes,
      })
      .select("id, code")
      .single(),
  );
  if (error || !consultation) return fail(`consultation insert failed (lead ${lead.code}): ${error?.message ?? "no row"}`);

  // Existing customers stay in their won stage; the booking itself is listed under CRM → Consultations.
  if (!lead.converted_at && ["new", "contacted", "qualified"].includes(lead.status)) {
    await supabase.from("leads").update({ status: "consultation_scheduled" }).eq("id", lead.id);
  }

  const payload = { reference: consultation.code, name: input.fullName, when: preferredAt, type: input.consultationType };
  await Promise.all([
    notify({ template: "consultation_requested", email, mobile: input.mobile, userId: viewer?.id, payload }),
    alertStaff(lead, "consultation_counsellor_alert", { ...payload, consultationId: consultation.id, leadId: lead.id }),
  ]);

  return { status: "success", data: { reference: consultation.code } };
}

const ENQUIRY_FIELDS = ["fullName", "email", "mobile", "country", "message", "consent"];

export async function submitEnquiry(_prev: FormState<LeadResult>, formData: FormData): Promise<FormState<LeadResult>> {
  if (isBot(formData)) return { status: "success", data: { reference: demoReference("LD") } };
  const values = echo(formData, ENQUIRY_FIELDS);
  if (!(await rateLimit("enquiry", 5, 10 * 60_000)).ok) return { ...TOO_MANY, values };

  const parsed = enquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error), values };
  }
  const input = parsed.data;
  const attribution = readAttribution(formData);
  if (!isSupabaseAdminConfigured()) {
    console.info("[enquiry] Supabase not configured — enquiry not persisted", { email: input.email });
    return { status: "success", data: { reference: demoReference("LD"), demo: true } };
  }

  const viewer = await getViewer();
  const supabase = createAdminClient();
  const at = new Date().toISOString();
  const result = await upsertWebsiteLead(supabase, {
    source: "enquiry",
    attribution,
    activity: `Website enquiry: ${input.message}`,
    fields: {
      user_id: viewer?.id ?? undefined,
      full_name: input.fullName,
      email: input.email,
      mobile: input.mobile,
      destination_country: input.country,
      assessment: { message: input.message, enquiryConsent: { accepted: true, at } },
    },
  });
  if ("error" in result) {
    const queued = await recordIntakeFailure("enquiry", { fullName: input.fullName, email: input.email, mobile: input.mobile, payload: input, attribution }, result.error);
    return queued ? { status: "success", data: { reference: queued, queued: true } } : { status: "error", message: SAVE_FAILED, values };
  }
  const { lead } = result;
  await Promise.all([
    notify({ template: "enquiry_received", email: input.email, userId: viewer?.id, payload: { reference: lead.code, name: input.fullName } }),
    alertStaff(lead, "lead_assigned", { leadId: lead.id, reference: lead.code, name: input.fullName, source: "enquiry" }),
  ]);
  return { status: "success", data: { reference: lead.code } };
}

const clip = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Enquiry from an SEO landing page. The page decides the pipeline (never the
 * client), which sets the CRM visa category used for counsellor routing; the
 * qualification answers are stored on the lead. Uses the same intake path as
 * the other website forms (duplicate handling, failure queue, staff alerts).
 */
export async function submitLandingLead(_prev: FormState<LeadResult>, formData: FormData): Promise<FormState<LeadResult>> {
  if (isBot(formData)) return { status: "success", data: { reference: demoReference("LD") } };
  const page = landingPage(clip(formData.get("pagePath"), 120));
  if (!page) return { status: "error", message: "Invalid submission." };
  const pipeline = PIPELINES[page.pipeline];
  const values = echo(formData, ["fullName", "email", "mobile", "message", "consent", ...pipeline.fields.map((f) => `q_${f.name}`)]);
  if (!(await rateLimit("landing", 5, 10 * 60_000)).ok) return { ...TOO_MANY, values };

  const parsed = landingLeadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error), values };
  }
  const input = parsed.data;
  const attribution = readAttribution(formData);

  const answers: Record<string, string> = {};
  for (const field of pipeline.fields) {
    const value = clip(formData.get(`q_${field.name}`), 160);
    if (value) answers[field.name] = value;
  }

  if (!isSupabaseAdminConfigured()) {
    console.info("[landing] Supabase not configured — lead not persisted", { email: input.email, page: page.path, pipeline: page.pipeline });
    return { status: "success", data: { reference: demoReference("LD"), demo: true } };
  }

  // Pages without a fixed destination ask for one as free text; match it to a CMS country where possible.
  let destination = page.destination;
  if (!destination && answers.destination) {
    const wanted = answers.destination.toLowerCase();
    destination = (await getContent()).countries.find((c) => c.name.toLowerCase() === wanted || c.slug === wanted)?.slug;
  }
  const details = [
    `Landing page: ${page.path}`,
    `Pipeline: ${pipeline.label} → ${pipeline.team}`,
    qualificationSummary(page.pipeline, answers),
    input.message && `Message: ${input.message}`,
  ].filter(Boolean).join("\n");

  const viewer = await getViewer();
  const supabase = createAdminClient();
  const source = leadSourceFor(attribution.utm);
  const result = await upsertWebsiteLead(supabase, {
    source,
    attribution,
    activity: `Landing-page enquiry (${page.path})\n${details}`,
    fields: {
      user_id: viewer?.id ?? undefined,
      full_name: input.fullName,
      email: input.email,
      mobile: input.mobile,
      country_of_residence: answers.residence,
      destination_country: destination,
      visa_type: pipeline.visaType,
      campaign_name: attribution.utm.utm_campaign,
      purpose_of_travel: answers.purpose,
      preferred_travel_date: /^\d{4}-\d{2}$/.test(answers.travelMonth ?? "") ? `${answers.travelMonth}-01` : undefined,
      visa_rejection_history: answers.priorRefusal === "Yes" ? "Previous refusal reported on the enquiry form" : undefined,
      education_employment: [answers.qualification, answers.occupation ?? answers.occupationStatus, answers.experienceYears && `${answers.experienceYears} yrs experience`].filter(Boolean).join(" · ") || undefined,
      additional_requirements: details,
      assessment: {
        landing: { page: page.path, pipeline: page.pipeline, team: pipeline.team, answers, message: input.message },
        enquiryConsent: { accepted: true, at: new Date().toISOString() },
      },
    },
  });
  if ("error" in result) {
    const queued = await recordIntakeFailure("enquiry", { fullName: input.fullName, email: input.email, mobile: input.mobile, payload: { ...input, pipeline: page.pipeline, answers }, attribution }, result.error);
    return queued ? { status: "success", data: { reference: queued, queued: true } } : { status: "error", message: SAVE_FAILED, values };
  }
  const { lead } = result;
  await Promise.all([
    notify({ template: "enquiry_received", email: input.email, userId: viewer?.id, payload: { reference: lead.code, name: input.fullName } }),
    alertStaff(lead, "lead_assigned", { leadId: lead.id, reference: lead.code, name: input.fullName, source, country: destination ?? answers.destination ?? pipeline.label }),
  ]);
  return { status: "success", data: { reference: lead.code } };
}
