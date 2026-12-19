import { z } from "zod";

const phone = z.string().trim().regex(/^\+?[0-9\s()-]{7,20}$/, "Enter a valid mobile number");
const optionalText = (max = 120) => z.string().trim().max(max).optional().or(z.literal("")).transform((v) => v || undefined);
const optionalNumber = (min: number, max: number) =>
  z.union([z.literal(""), z.coerce.number().min(min).max(max)]).optional().transform((v) => (v === "" ? undefined : v));

/**
 * Guided eligibility assessment (PRD §6.4, Change Brief §4). Collects only what
 * initial screening needs; each step validates independently. Financial details
 * are no longer asked on the website — counsellors cover them in consultation.
 */
export const eligibilitySteps = {
  personal: z.object({
    fullName: z.string().trim().min(2, "Enter your full name").max(120),
    email: z.email("Enter a valid email").max(200),
    mobile: phone,
    dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth").refine((d) => {
      const age = (Date.now() - new Date(d).getTime()) / (365.25 * 86_400_000);
      return age >= 14 && age <= 100;
    }, "Enter a valid date of birth"),
    nationality: z.string().trim().min(2, "Enter your nationality").max(80),
    countryOfResidence: z.string().trim().min(2, "Enter your country of residence").max(80),
  }),
  destination: z.object({
    preferredCountry: z.string().trim().min(2, "Choose a destination"),
    preferredCity: optionalText(),
    objective: z.string().trim().min(2, "Choose your objective"),
  }),
  education: z.object({
    highestQualification: z.string().trim().min(2, "Choose your highest qualification"),
    institution: optionalText(),
    fieldOfStudy: optionalText(),
    graduationYear: optionalNumber(1950, new Date().getFullYear() + 6),
  }),
  work: z.object({
    currentOccupation: optionalText(),
    totalExperienceYears: optionalNumber(0, 60),
    industry: optionalText(),
    currentEmployer: optionalText(),
    jobPosition: optionalText(),
  }),
  language: z.object({
    testType: z.enum(["ielts", "pte", "toefl", "other", "none"]),
    overallScore: optionalNumber(0, 120),
    listening: optionalNumber(0, 120),
    reading: optionalNumber(0, 120),
    writing: optionalNumber(0, 120),
    speaking: optionalNumber(0, 120),
  }),
  /** Legacy step kept for older payloads; not shown in the form. */
  financial: z.object({
    annualIncome: optionalText(40),
    availableFunds: optionalText(40),
    sponsorship: optionalText(300),
  }),
  consent: z.object({
    consent: z.literal("on", { message: "Please accept to continue" }),
  }),
} as const;

export type EligibilityStepKey = keyof typeof eligibilitySteps;
export const ELIGIBILITY_STEP_ORDER: EligibilityStepKey[] = ["personal", "destination", "education", "work", "language", "consent"];

export const eligibilitySchema = z.object({
  personal: eligibilitySteps.personal,
  destination: eligibilitySteps.destination,
  education: eligibilitySteps.education,
  work: eligibilitySteps.work,
  language: eligibilitySteps.language,
  financial: eligibilitySteps.financial.optional(),
  consent: eligibilitySteps.consent,
});
export type EligibilityInput = z.infer<typeof eligibilitySchema>;

export const consultationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email").max(200),
  mobile: phone,
  country: z.string().trim().min(2, "Choose a destination"),
  visaType: z.string().trim().min(2, "Choose a visa type"),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  preferredTime: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  consultationType: z.enum(["phone", "video", "office"], { message: "Choose a consultation type" }),
  notes: optionalText(1000),
}).refine((v) => new Date(`${v.preferredDate}T${v.preferredTime}`) > new Date(), {
  path: ["preferredDate"],
  message: "Choose a future date and time",
});
export type ConsultationInput = z.infer<typeof consultationSchema>;

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email").max(200),
  mobile: phone,
  country: optionalText(),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(2000),
  consent: z.literal("on", { message: "Please accept the privacy notice to send your enquiry" }),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

/** Short pipeline-specific enquiry on the SEO landing pages (SEO brief §10). Qualification answers are validated separately against the pipeline's field list. */
export const landingLeadSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email").max(200),
  mobile: phone,
  pagePath: z.string().trim().regex(/^\/[a-z0-9-]+(\/[a-z0-9-]+)?$/).max(120),
  message: optionalText(1000),
  consent: z.literal("on", { message: "Please agree so we can contact you" }),
});
export type LandingLeadInput = z.infer<typeof landingLeadSchema>;

export const OBJECTIVE_TO_CATEGORY: Record<string, string> = {
  study: "student",
  work: "work",
  skilled: "skilled",
  visit: "visitor",
  business: "business",
  family: "family",
  pr: "permanent-residency",
  citizenship: "citizenship",
  "job-seeker": "job-seeker",
};
