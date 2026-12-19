import type { Pipeline } from "./types";

/**
 * Lead qualification & CRM routing per pipeline (brief §10).
 *
 * Public forms stay short and never ask for passport scans, bank statements
 * or identity numbers — those are collected later through the secure
 * dashboard upload. Each pipeline maps to a CRM visa category, which is what
 * counsellor auto-assignment matches on (see pick_counsellor_for_lead).
 */

export type LeadField = {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "month";
  options?: string[];
  placeholder?: string;
  /** Spans the full form width. */
  wide?: boolean;
};

export type PipelineConfig = {
  label: string;
  /** Team named in the brief's routing table. */
  team: string;
  /** leads.visa_type / CRM visa_category key used for routing and reports. */
  visaType: string;
  /** Label for the e-mail field ("Official email" for corporate enquiries). */
  emailLabel?: string;
  formTitle: string;
  fields: LeadField[];
};

const YES_NO = ["Yes", "No"];
const QUALIFICATION = ["Diploma / vocational", "Bachelor's degree", "Master's degree", "Doctorate", "Other"];
const TIMELINE = ["As soon as possible", "Within 3 months", "3–6 months", "6–12 months", "Just exploring"];
const LANGUAGE_TEST = ["Not taken yet", "IELTS", "PTE", "CELPIP", "TOEFL", "French (TEF / TCF)", "German (Goethe / telc)", "Other"];

const DESTINATION: LeadField = { name: "destination", label: "Destination", type: "text", placeholder: "Country you want to go to" };

export const PIPELINES: Record<Pipeline, PipelineConfig> = {
  skilled: {
    label: "Skilled immigration & PR",
    team: "Skilled immigration specialist",
    visaType: "skilled",
    formTitle: "Get a free profile assessment",
    fields: [
      DESTINATION,
      { name: "age", label: "Age", type: "number" },
      { name: "qualification", label: "Highest qualification", type: "select", options: QUALIFICATION },
      { name: "occupation", label: "Occupation", type: "text", placeholder: "e.g. Software engineer" },
      { name: "experienceYears", label: "Years of experience", type: "number" },
      { name: "languageTest", label: "Language test", type: "select", options: LANGUAGE_TEST },
      { name: "jobOffer", label: "Job offer abroad?", type: "select", options: YES_NO },
      { name: "timeline", label: "When do you plan to move?", type: "select", options: TIMELINE },
    ],
  },
  "canada-pr": {
    label: "Canada PR / PNP",
    team: "Canada specialist",
    visaType: "permanent-residency",
    formTitle: "Get a free CRS assessment",
    fields: [
      { name: "age", label: "Age", type: "number" },
      { name: "qualification", label: "Highest qualification", type: "select", options: QUALIFICATION },
      { name: "occupation", label: "Occupation (NOC if known)", type: "text" },
      { name: "experienceYears", label: "Years of experience", type: "number" },
      { name: "languageTest", label: "Language test", type: "select", options: LANGUAGE_TEST },
      { name: "crsScore", label: "CRS score (if known)", type: "text" },
      { name: "province", label: "Preferred province", type: "text", placeholder: "Any / not sure" },
      { name: "jobOffer", label: "Canadian job offer?", type: "select", options: YES_NO },
      { name: "family", label: "Who is applying?", type: "select", options: ["Just me", "With spouse / partner", "With spouse and children"] },
    ],
  },
  visitor: {
    label: "Tourist & visitor visas",
    team: "Visitor visa team",
    visaType: "visitor",
    formTitle: "Get visitor visa assistance",
    fields: [
      DESTINATION,
      { name: "purpose", label: "Purpose of visit", type: "select", options: ["Tourism", "Visiting family or friends", "Business visit", "Other"] },
      { name: "travelMonth", label: "Planned travel month", type: "month" },
      { name: "applicants", label: "Number of applicants", type: "number" },
      { name: "occupationStatus", label: "You are", type: "select", options: ["Salaried", "Self-employed / business owner", "Student", "Retired", "Homemaker", "Other"] },
      { name: "priorRefusal", label: "Any previous visa refusal?", type: "select", options: YES_NO },
    ],
  },
  study: {
    label: "Study visas",
    team: "Study visa team",
    visaType: "student",
    formTitle: "Get study visa guidance",
    fields: [
      DESTINATION,
      { name: "intake", label: "Target intake", type: "text", placeholder: "e.g. September 2027" },
      { name: "qualification", label: "Highest qualification", type: "select", options: ["Class 12", "Diploma", "Bachelor's degree", "Master's degree", "Other"] },
      { name: "courseLevel", label: "Course level you want", type: "select", options: ["Diploma / certificate", "Bachelor's", "Master's", "PhD", "Not sure"] },
      { name: "admissionStatus", label: "Admission status", type: "select", options: ["Not applied yet", "Applied, awaiting offer", "Offer received"] },
      { name: "funding", label: "How will you fund your studies?", type: "select", options: ["Family funds", "Education loan", "Scholarship", "Combination", "Not sure"] },
    ],
  },
  corporate: {
    label: "Corporate immigration / ICT",
    team: "Senior corporate mobility consultant",
    visaType: "corporate",
    emailLabel: "Official email",
    formTitle: "Talk to a corporate mobility consultant",
    fields: [
      { name: "company", label: "Company", type: "text" },
      { name: "companyWebsite", label: "Company website", type: "text", placeholder: "example.com" },
      { name: "designation", label: "Your designation", type: "text" },
      DESTINATION,
      { name: "entityRelationship", label: "Sending / receiving entity", type: "select", options: ["Same company group", "Client / third party", "New entity being set up", "Not sure"] },
      { name: "employeeRole", label: "Employee role / seniority", type: "text", placeholder: "e.g. Senior manager, specialist" },
      { name: "employeeCount", label: "Employees moving", type: "number" },
      { name: "timeline", label: "Transfer timeline", type: "select", options: TIMELINE },
    ],
  },
  evisa: {
    label: "E-visas & travel authorisations",
    team: "E-visa operations team",
    visaType: "evisa",
    formTitle: "Check e-visa options",
    fields: [
      DESTINATION,
      { name: "nationality", label: "Passport nationality", type: "text", placeholder: "e.g. Indian" },
      { name: "residence", label: "Country of residence", type: "text" },
      { name: "purpose", label: "Purpose of travel", type: "select", options: ["Tourism", "Business", "Transit", "Other"] },
      { name: "travelMonth", label: "Planned travel month", type: "month" },
      { name: "applicants", label: "Number of applicants", type: "number" },
    ],
  },
};

export const PIPELINE_KEYS = Object.keys(PIPELINES) as Pipeline[];

/** Marketing attribution captured from the landing URL (brief §12: CRM source capture). */
export const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"] as const;
export type Attribution = Partial<Record<(typeof ATTRIBUTION_KEYS)[number], string>>;

/** Maps attribution onto the CRM lead-source option keys (crm_options kind "lead_source"). */
export function leadSourceFor(a: Attribution): string {
  const source = (a.utm_source ?? "").toLowerCase();
  const paid = /^(cpc|ppc|paid|paidsearch|paid_social|paidsocial|display)$/.test((a.utm_medium ?? "").toLowerCase());
  if (a.gclid || (source.includes("google") && paid)) return "google_ads";
  if (a.fbclid || ((/facebook|instagram|meta|^fb$|^ig$/.test(source)) && paid)) return "meta_ads";
  if (source.includes("instagram")) return "instagram";
  return "landing_page";
}

/** "Label: value" lines for the answered qualification fields, shown on the CRM lead. */
export function qualificationSummary(pipeline: Pipeline, answers: Record<string, string>): string {
  return PIPELINES[pipeline].fields
    .filter((f) => answers[f.name])
    .map((f) => `${f.label}: ${answers[f.name]}`)
    .join("\n");
}
