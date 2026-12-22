import { waNumber } from "./billing";

/**
 * Client profile form (/client/<token>): one definition shared by the public
 * form, its server-side validation and the CRM's "Client profile" tab.
 */

export type ProfileField = {
  name: string;
  label: string;
  type?: "text" | "date" | "select" | "textarea" | "tel" | "email";
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  max?: number;
};
export type ProfileSection = { key: string; title: string; description: string; fields: ProfileField[] };
export type ProfileData = Record<string, Record<string, string>>;

const opts = (...labels: string[]) => labels.map((l) => ({ value: l.toLowerCase().replace(/[^a-z0-9]+/g, "_"), label: l }));
const YES_NO = opts("No", "Yes");

export const PROFILE_SECTIONS: ProfileSection[] = [
  {
    key: "personal", title: "Personal details", description: "Exactly as printed on your passport.",
    fields: [
      { name: "full_name", label: "Full name (as in passport)", required: true, max: 120, autoComplete: "name" },
      { name: "date_of_birth", label: "Date of birth", type: "date", required: true },
      { name: "gender", label: "Gender", type: "select", required: true, options: opts("Male", "Female", "Other", "Prefer not to say") },
      { name: "marital_status", label: "Marital status", type: "select", required: true, options: opts("Single", "Married", "Divorced", "Widowed", "Separated") },
      { name: "place_of_birth", label: "Place of birth", required: true, max: 120, placeholder: "City, state, country" },
      { name: "nationality", label: "Nationality", required: true, max: 80, placeholder: "Indian" },
    ],
  },
  {
    key: "contact", title: "Contact & address", description: "Where we can reach you, and your current home address.",
    fields: [
      { name: "mobile", label: "Mobile number", type: "tel", required: true, autoComplete: "tel" },
      { name: "whatsapp", label: "WhatsApp number", type: "tel", hint: "If different from your mobile number" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "address", label: "Current address", type: "textarea", required: true, max: 400 },
      { name: "city", label: "City", required: true, max: 80 },
      { name: "state", label: "State", required: true, max: 80 },
      { name: "pincode", label: "PIN / postal code", required: true, max: 12 },
      { name: "country", label: "Country", required: true, max: 80, placeholder: "India" },
      { name: "permanent_address", label: "Permanent address", type: "textarea", max: 400, hint: "If different from your current address" },
      { name: "emergency_name", label: "Emergency contact name", required: true, max: 120 },
      { name: "emergency_phone", label: "Emergency contact number", type: "tel", required: true },
    ],
  },
  {
    key: "passport", title: "Passport", description: "From the first and last page of your current passport.",
    fields: [
      { name: "passport_number", label: "Passport number", required: true, max: 20 },
      { name: "issue_place", label: "Place of issue", required: true, max: 80 },
      { name: "issue_date", label: "Date of issue", type: "date", required: true },
      { name: "expiry_date", label: "Date of expiry", type: "date", required: true },
      { name: "old_passports", label: "Previous passports", type: "textarea", max: 500, hint: "Number, issue and expiry date of any older passports" },
    ],
  },
  {
    key: "family", title: "Family", description: "Most visa forms ask for these details.",
    fields: [
      { name: "father_name", label: "Father's name", required: true, max: 120 },
      { name: "mother_name", label: "Mother's name", required: true, max: 120 },
      { name: "spouse_name", label: "Spouse's name", max: 120, hint: "If married" },
      { name: "spouse_dob", label: "Spouse's date of birth", type: "date" },
      { name: "children", label: "Children", type: "textarea", max: 600, hint: "Name and date of birth of each child" },
      { name: "relatives_abroad", label: "Relatives in the country you're applying to", type: "textarea", max: 600, hint: "Name, relationship and city" },
    ],
  },
  {
    key: "work", title: "Education & work", description: "Your latest qualification and what you do now.",
    fields: [
      { name: "qualification", label: "Highest qualification", required: true, max: 120, placeholder: "B.Com" },
      { name: "institution", label: "School / college / university", max: 160 },
      { name: "completion_year", label: "Year of completion", max: 4 },
      { name: "occupation", label: "Current occupation", type: "select", required: true, options: opts("Salaried", "Self-employed / business", "Student", "Homemaker", "Retired", "Not working") },
      { name: "employer", label: "Employer / business name", max: 160 },
      { name: "designation", label: "Job title", max: 120 },
      { name: "monthly_income", label: "Monthly income", max: 40, placeholder: "₹" },
      { name: "employer_address", label: "Employer / business address", type: "textarea", max: 400 },
      { name: "work_history", label: "Previous jobs", type: "textarea", max: 1000, hint: "Company, job title and dates" },
    ],
  },
  {
    key: "travel", title: "Travel plan & history", description: "Please mention every past refusal. Embassies check this.",
    fields: [
      { name: "purpose", label: "Purpose of travel", required: true, max: 200, placeholder: "Tourism, study, work, family visit…" },
      { name: "travel_date", label: "Planned travel date", type: "date" },
      { name: "duration", label: "Length of stay", max: 60, placeholder: "e.g. 15 days, 2 years" },
      { name: "funding", label: "Who is paying for the trip?", type: "select", required: true, options: opts("Self", "Parents", "Spouse", "Employer", "Sponsor", "Education loan") },
      { name: "sponsor_details", label: "Sponsor details", type: "textarea", max: 400, hint: "Name, relationship and occupation, if someone else is paying" },
      { name: "countries_visited", label: "Countries visited in the last 10 years", type: "textarea", max: 1000, hint: "Country, month and year" },
      { name: "visa_refused", label: "Has any country ever refused you a visa?", type: "select", required: true, options: YES_NO },
      { name: "refusal_details", label: "Refusal details", type: "textarea", max: 1000, hint: "Country, date and reason, if you answered yes" },
      { name: "other_information", label: "Anything else we should know", type: "textarea", max: 1000 },
    ],
  },
];

export const sectionByKey = new Map(PROFILE_SECTIONS.map((s) => [s.key, s]));

/** Must be uploaded before the profile can be submitted (while the CRM offers these types). */
export const REQUIRED_DOCUMENTS = ["passport", "photograph"];
/** Prepared by the consultancy, so clients aren't asked for them. */
export const STAFF_DOCUMENTS = ["embassy_documents", "visa_application_form"];
export const MAX_CLIENT_DOCUMENTS = 60;
export const LINK_VALID_DAYS = 30;

export const CLIENT_TOKEN_RE = /^[0-9a-f]{64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isRealDate = (v: string) => {
  if (!DATE_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

/** Validates one section. Returns only the fields defined for it, trimmed, without blanks. */
export function parseSection(section: ProfileSection, input: Record<string, unknown>, today: string) {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const f of section.fields) {
    const raw = input[f.name];
    const v = typeof raw === "string" ? raw.trim() : "";
    if (!v) {
      if (f.required) errors[f.name] = "This is required";
      continue;
    }
    if (v.length > (f.max ?? 254)) errors[f.name] = `Keep this under ${f.max ?? 254} characters`;
    else if (f.type === "date" && !isRealDate(v)) errors[f.name] = "Enter a valid date";
    else if (f.type === "select" && !f.options?.some((o) => o.value === v)) errors[f.name] = "Choose one of the options";
    else if (f.type === "tel" && !/^\+?[0-9\s()-]{7,20}$/.test(v)) errors[f.name] = "Enter a valid phone number";
    else if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.name] = "Enter a valid email";
    values[f.name] = v;
  }

  const check = (name: string, bad: boolean, message: string) => {
    if (bad && values[name] && !errors[name]) errors[name] = message;
  };
  check("date_of_birth", values.date_of_birth >= today, "Date of birth must be in the past");
  check("spouse_dob", values.spouse_dob >= today, "Date of birth must be in the past");
  if (section.key === "passport") {
    if (values.passport_number) values.passport_number = values.passport_number.toUpperCase().replace(/\s+/g, "");
    check("passport_number", !/^[A-Z0-9]{5,20}$/.test(values.passport_number ?? ""), "Use letters and numbers only");
    check("issue_date", values.issue_date > today, "Date of issue can't be in the future");
    check("expiry_date", !!values.issue_date && values.expiry_date <= values.issue_date, "Expiry must be after the date of issue");
  }
  check("completion_year", !/^(19|20)\d{2}$/.test(values.completion_year ?? ""), "Enter a 4-digit year");
  if (values.visa_refused === "yes" && !values.refusal_details) errors.refusal_details = "Please give the country, date and reason";
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

/** Sections that are saved and still valid. */
export function completedSections(data: ProfileData, today: string) {
  return PROFILE_SECTIONS.filter((s) => data[s.key] && parseSection(s, data[s.key], today).ok).map((s) => s.key);
}

export function displayValue(field: ProfileField, value: string | undefined) {
  if (!value) return null;
  return field.type === "select" ? field.options?.find((o) => o.value === value)?.label ?? value : value;
}

export const clientProfileUrl = (siteUrl: string, token: string) => `${siteUrl.replace(/\/$/, "")}/client/${token}`;

export function clientProfileMessage(name: string, company: string, url: string) {
  return `Hello ${name.split(" ")[0]}, please complete your profile and upload your documents for your visa file using this private link: ${url}\nYou can save and continue later. Please don't forward this link to anyone. — ${company}`;
}

/** Opens a chat in the staff member's own WhatsApp with the message ready to send. */
export function whatsappShareUrl(phone: string | null | undefined, text: string) {
  return `https://wa.me/${waNumber(phone) ?? ""}?text=${encodeURIComponent(text)}`;
}

type Row = Record<string, unknown>;
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(", ") || undefined;

/**
 * Copies the submitted answers into the customer and lead records. Only empty
 * fields are filled: anything staff already entered stays as it is.
 */
export function recordUpdates(data: ProfileData, customer: Row, lead: Row | null) {
  const { personal = {}, contact = {}, passport = {}, work = {}, travel = {} } = data;
  const blanks = (row: Row, wanted: Record<string, string | boolean | undefined>) =>
    Object.fromEntries(Object.entries(wanted).filter(([k, v]) => v !== undefined && v !== "" && (row[k] === null || row[k] === undefined || row[k] === "")));
  return {
    customer: blanks(customer, {
      email: contact.email?.toLowerCase(),
      mobile: contact.mobile,
      whatsapp: contact.whatsapp,
      address: join(contact.address, contact.city, contact.state, contact.pincode, contact.country),
    }),
    lead: lead
      ? blanks(lead, {
          whatsapp: contact.whatsapp,
          date_of_birth: personal.date_of_birth,
          gender: personal.gender,
          nationality: personal.nationality,
          current_city: contact.city,
          current_country: contact.country,
          passport_available: passport.passport_number ? true : undefined,
          passport_number: passport.passport_number,
          passport_expiry: passport.expiry_date,
          purpose_of_travel: travel.purpose,
          preferred_travel_date: travel.travel_date,
          previous_visa_history: travel.countries_visited,
          visa_rejection_history: travel.visa_refused === "yes" ? travel.refusal_details : undefined,
          education_employment: join(work.qualification, work.designation, work.employer),
        })
      : {},
  };
}
