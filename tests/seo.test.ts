import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { landingLeadSchema } from "@/lib/leads/schemas";
import { keywordMapCsv } from "@/lib/seo/keyword-map";
import { LANDING_HUBS, LANDING_PAGES, landingPage } from "@/lib/seo/landing-pages";
import { PIPELINES, PIPELINE_KEYS, leadSourceFor, qualificationSummary } from "@/lib/seo/pipelines";

const text = (p: (typeof LANDING_PAGES)[number]) =>
  [p.title, p.description, p.h1, p.intro, ...p.audience, ...p.help, ...(p.documents ?? []), ...p.sections.flatMap((s) => [s.heading, ...(s.body ?? []), ...(s.bullets ?? [])]), ...p.faqs.flatMap((f) => [f.question, f.answer])].join("\n");

describe("SEO landing pages", () => {
  it("covers every page group in the brief's architecture (§8)", () => {
    for (const path of [
      "/australia/skilled-migration", "/australia/subclass-189", "/australia/subclass-190", "/australia/subclass-491",
      "/canada-pr", "/canada/express-entry", "/canada/pnp",
      "/germany/opportunity-card", "/germany/skilled-immigration", "/germany/eu-blue-card",
      "/tourist-visa/usa", "/tourist-visa/uk", "/tourist-visa/australia", "/tourist-visa/canada", "/tourist-visa/new-zealand", "/tourist-visa/schengen",
      "/study-visa", "/corporate-immigration", "/global-mobility", "/intra-company-transfer-visa", "/corporate-work-permit", "/evisa",
    ]) expect(landingPage(path), path).toBeDefined();
  });

  it("keeps the commercial priority order P1 → P5", () => {
    const priorities = LANDING_PAGES.map((p) => p.priority);
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b));
  });

  it("has unique, well-formed paths, titles and descriptions", () => {
    const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);
    unique(LANDING_PAGES.map((p) => p.path));
    unique(LANDING_PAGES.map((p) => p.title));
    unique(LANDING_PAGES.map((p) => p.h1));
    unique(LANDING_PAGES.map((p) => p.description));
    for (const p of LANDING_PAGES) {
      expect(p.path, p.path).toMatch(/^\/[a-z0-9-]+(\/[a-z0-9-]+)?$/);
      expect(p.title.length, `${p.path} title`).toBeLessThanOrEqual(65);
      expect(p.description.length, `${p.path} description`).toBeGreaterThanOrEqual(110);
      expect(p.description.length, `${p.path} description`).toBeLessThanOrEqual(170);
      expect(p.faqs.length, `${p.path} faqs`).toBeGreaterThanOrEqual(3);
      expect(p.sections.length, `${p.path} sections`).toBeGreaterThanOrEqual(3);
      expect(p.keywords.length, `${p.path} keywords`).toBeGreaterThan(0);
      for (const s of p.sources) expect(s.url, p.path).toMatch(/^https:\/\//);
    }
  });

  it("links only to pages that exist", () => {
    for (const p of LANDING_PAGES) {
      for (const target of [p.parent, ...(p.related ?? [])].filter(Boolean)) expect(landingPage(target!), `${p.path} → ${target}`).toBeDefined();
    }
    for (const hub of LANDING_HUBS) expect(landingPage(hub), hub).toBeDefined();
  });

  it("makes no prohibited promises (§13)", () => {
    const banned = [/100\s?%/i, /\bsuccess rate\b/i, /\bguaranteed (visa|approval|job|nomination|appointment|admission|invitation)/i, /\bwe guarantee\b/i, /\bfastest\b/i, /₹|\bINR\b|\bUSD\b|\$\d/];
    for (const p of LANDING_PAGES) for (const re of banned) expect(text(p), `${p.path} ${re}`).not.toMatch(re);
  });

  it("never labels Ireland as Schengen", () => {
    const schengen = text(landingPage("/tourist-visa/schengen")!);
    expect(schengen).toMatch(/Ireland/);
    expect(schengen).toMatch(/Ireland[^.]*\b(not|separate|own)\b/i);
  });

  it("keeps the keyword map in docs/seo in sync", () => {
    const file = "docs/seo/keyword-map.csv";
    const csv = keywordMapCsv();
    if (process.env.UPDATE_SEO_MAP || !existsSync(file)) {
      mkdirSync("docs/seo", { recursive: true });
      writeFileSync(file, csv);
    }
    expect(readFileSync(file, "utf8")).toBe(csv);
  });
});

describe("lead pipelines", () => {
  it("routes each pipeline to a team and CRM visa category", () => {
    expect(PIPELINE_KEYS).toEqual(["skilled", "canada-pr", "visitor", "study", "corporate", "evisa"]);
    expect(Object.fromEntries(PIPELINE_KEYS.map((k) => [k, PIPELINES[k].visaType]))).toEqual({
      skilled: "skilled", "canada-pr": "permanent-residency", visitor: "visitor", study: "student", corporate: "corporate", evisa: "evisa",
    });
    for (const p of LANDING_PAGES) expect(PIPELINES[p.pipeline], p.path).toBeDefined();
  });

  it("never asks for identity or financial documents on the public form", () => {
    for (const k of PIPELINE_KEYS) for (const f of PIPELINES[k].fields) expect(`${f.name} ${f.label}`).not.toMatch(/passport (number|scan)|aadhaar|pan\b|bank|statement|upload/i);
  });

  it("derives the CRM lead source from campaign attribution", () => {
    expect(leadSourceFor({})).toBe("landing_page");
    expect(leadSourceFor({ gclid: "abc" })).toBe("google_ads");
    expect(leadSourceFor({ utm_source: "google", utm_medium: "cpc" })).toBe("google_ads");
    expect(leadSourceFor({ utm_source: "google", utm_medium: "organic" })).toBe("landing_page");
    expect(leadSourceFor({ utm_source: "facebook", utm_medium: "paid_social" })).toBe("meta_ads");
    expect(leadSourceFor({ utm_source: "instagram", utm_medium: "social" })).toBe("instagram");
  });

  it("summarises only answered questions", () => {
    expect(qualificationSummary("visitor", { purpose: "Tourism", applicants: "2", unknown: "x" })).toBe("Purpose of visit: Tourism\nNumber of applicants: 2");
  });

  it("validates the enquiry and requires consent", () => {
    const base = { fullName: "Test User", email: "t@example.com", mobile: "+91 98765 43210", pagePath: "/canada-pr" };
    expect(landingLeadSchema.safeParse({ ...base, consent: "on" }).success).toBe(true);
    expect(landingLeadSchema.safeParse(base).success).toBe(false);
    expect(landingLeadSchema.safeParse({ ...base, consent: "on", pagePath: "https://evil.example" }).success).toBe(false);
  });
});
