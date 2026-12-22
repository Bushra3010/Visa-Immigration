import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { completedSections, parseSection, recordUpdates, sectionByKey, whatsappShareUrl } from "@/lib/crm/client-profile";

const TODAY = "2026-12-22";
const passport = sectionByKey.get("passport")!;
const travel = sectionByKey.get("travel")!;
const goodPassport = { passport_number: "z 1234567", issue_place: "Delhi", issue_date: "2020-01-01", expiry_date: "2030-01-01" };

describe("client profile sections", () => {
  it("normalises the passport number and drops unknown fields", () => {
    const r = parseSection(passport, { ...goodPassport, token: "x", status: "submitted" }, TODAY);
    expect(r.ok).toBe(true);
    expect(r.values).toEqual({ ...goodPassport, passport_number: "Z1234567" });
  });
  it("rejects impossible, future and reversed dates", () => {
    expect(parseSection(passport, { ...goodPassport, issue_date: "2020-02-31" }, TODAY).errors.issue_date).toBeTruthy();
    expect(parseSection(passport, { ...goodPassport, issue_date: "2027-01-01" }, TODAY).errors.issue_date).toBeTruthy();
    expect(parseSection(passport, { ...goodPassport, expiry_date: "2019-01-01" }, TODAY).errors.expiry_date).toBeTruthy();
  });
  it("asks for refusal details only after a refusal", () => {
    const base = { purpose: "Tourism", funding: "self" };
    expect(parseSection(travel, { ...base, visa_refused: "no" }, TODAY).ok).toBe(true);
    expect(parseSection(travel, { ...base, visa_refused: "yes" }, TODAY).errors.refusal_details).toBeTruthy();
    expect(parseSection(travel, { ...base, visa_refused: "maybe" }, TODAY).ok).toBe(false);
  });
  it("counts only valid saved sections as complete", () => {
    expect(completedSections({ passport: goodPassport, travel: { purpose: "x" } }, TODAY)).toEqual(["passport"]);
  });
});

describe("recordUpdates", () => {
  it("fills blanks and never overwrites what staff entered", () => {
    const { customer, lead } = recordUpdates(
      { contact: { email: "New@x.com", mobile: "999", address: "1 Road", city: "Delhi" }, passport: goodPassport },
      { email: "old@x.com", mobile: null, address: "" },
      { passport_number: "OLD", passport_expiry: null },
    );
    expect(customer).toEqual({ mobile: "999", address: "1 Road, Delhi" });
    expect(lead).toMatchObject({ passport_expiry: "2030-01-01", current_city: "Delhi", passport_available: true });
    expect(lead).not.toHaveProperty("passport_number");
  });
});

it("builds a WhatsApp share link with the text encoded", () => {
  expect(whatsappShareUrl("98765 43210", "Hi & bye")).toBe("https://wa.me/919876543210?text=Hi%20%26%20bye");
});

describe("link-removal directive (Dec 2026)", () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx$/.test(e.name) ? [join(dir, e.name)] : []));
  const PUBLIC = ["src/app/(site)", "src/app/(immigration)", "src/components/site"].flatMap(files);
  it("has no outbound government links in public pages", () => {
    const bad = PUBLIC.filter((f) => /href=["'{`]+https?:\/\/[^"'`]*\.(gov|gc\.ca|gouv|europa\.eu)/.test(readFileSync(f, "utf8")) || /href=\{[^}]*(sources?|official)[^}]*\.(url|href)/i.test(readFileSync(f, "utf8")));
    expect(bad).toEqual([]);
  });
});
