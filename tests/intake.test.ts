import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/notifications", () => ({ notifyInApp: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn(() => { throw new Error("database unreachable"); }) }));

const { readAttribution, recordIntakeFailure, withRetry } = await import("@/lib/leads/intake");

describe("lead intake attribution", () => {
  it("keeps the source page and only campaign parameters", () => {
    const fd = new FormData();
    fd.set("source_page", "/countries/canada?utm_source=google");
    fd.set("utm", JSON.stringify({ utm_source: "google", utm_campaign: "pr", gclid: "abc", evil: "<script>" }));
    expect(readAttribution(fd)).toEqual({ sourcePage: "/countries/canada?utm_source=google", utm: { utm_source: "google", utm_campaign: "pr", gclid: "abc" } });
  });

  it("tolerates missing or malformed attribution", () => {
    const fd = new FormData();
    fd.set("utm", "not json");
    expect(readAttribution(fd)).toEqual({ sourcePage: undefined, utm: {} });
  });
});

describe("lead intake reliability", () => {
  it("retries a failed write once", async () => {
    const op = vi.fn().mockResolvedValueOnce({ error: { message: "timeout" } }).mockResolvedValueOnce({ error: null, data: 1 });
    const result = await withRetry(op);
    expect(op).toHaveBeenCalledTimes(2);
    expect(result.error).toBeNull();
  });

  it("logs the full submission when even the failure queue is unreachable", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const ref = await recordIntakeFailure("enquiry", { fullName: "Asha", email: "A@x.com", mobile: "+91 90000 00000", payload: { message: "hi" }, attribution: { utm: {} } }, "insert failed");
    expect(ref).toBeNull();
    const line = log.mock.calls.find((c) => c[0] === "LEAD_INTAKE_FAILURE");
    expect(line).toBeTruthy();
    expect(JSON.parse(line![1] as string)).toMatchObject({ form: "enquiry", email: "a@x.com", payload: { submission: { message: "hi" } } });
    log.mockRestore();
  });
});
