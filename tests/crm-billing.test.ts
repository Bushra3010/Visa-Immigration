import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { addDaysIso, allocateInstallments, fillTemplate, GSTIN_RE, gstSummary, PAYMENT_PLANS, splitAmount, waNumber } from "@/lib/crm/billing";
import { verifyRazorpaySignature } from "@/lib/payments/payment-links";

const item = (taxable: number, rate: number) => {
  const tax = Math.round(taxable * rate) / 100;
  return { taxable_amount: taxable, tax_amount: tax, total: taxable + tax, gst_rate: rate };
};

describe("GST summary", () => {
  it("splits CGST/SGST within the same state", () => {
    const g = gstSummary([item(10000, 18), item(1000, 5)], "07AQUPG7824J1Z9", "07ABCDE1234F1Z5");
    expect(g).toMatchObject({ taxable: 11000, tax: 1850, total: 12850, interState: false, cgst: 925, sgst: 925, igst: 0 });
  });
  it("uses IGST for another state's GSTIN", () => {
    const g = gstSummary([item(10000, 18)], "07AQUPG7824J1Z9", "27ABCDE1234F1Z5");
    expect(g).toMatchObject({ interState: true, igst: 1800, cgst: 0, sgst: 0, total: 11800 });
  });
  it("treats customers without GSTIN as intra-state and keeps odd paise", () => {
    const g = gstSummary([{ taxable_amount: 99.99, tax_amount: 18.01, total: 118, gst_rate: 18 }], "07AQUPG7824J1Z9", null);
    expect(g.cgst + g.sgst).toBeCloseTo(18.01, 2);
    expect(g.interState).toBe(false);
  });
  it("validates GSTIN format", () => {
    expect(GSTIN_RE.test("07AQUPG7824J1Z9")).toBe(true);
    expect(GSTIN_RE.test("07aqupg7824j1z9")).toBe(false);
    expect(GSTIN_RE.test("07AQUPG7824J1X9")).toBe(false);
  });
});

describe("payment plans", () => {
  it("splits so the parts add up to the total", () => {
    for (const p of PAYMENT_PLANS) {
      const parts = splitAmount(11801, p.split);
      expect(parts.reduce((a, b) => a + b, 0)).toBeCloseTo(11801, 2);
      expect(parts).toHaveLength(p.labels.length);
    }
    expect(splitAmount(10000, [40, 30, 30])).toEqual([4000, 3000, 3000]);
  });
  it("allocates received money oldest-first", () => {
    const plan = [
      { id: "a", label: "Advance", due_date: "2026-12-01", amount: 5000 },
      { id: "b", label: "Second", due_date: "2026-12-10", amount: 3000 },
      { id: "c", label: "Final", due_date: "2027-01-10", amount: 2000 },
      { id: "d", label: "Later", due_date: "2027-02-10", amount: 1000 },
    ];
    const r = allocateInstallments(plan, 6000, "2026-12-08");
    expect(r.map((i) => [i.paid, i.outstanding, i.status])).toEqual([
      [5000, 0, "paid"], [1000, 2000, "partial"], [0, 2000, "upcoming"], [0, 1000, "upcoming"],
    ]);
    expect(allocateInstallments(plan, 0, "2026-12-08")[0].status).toBe("overdue");
    expect(allocateInstallments(plan, 6000, "2026-12-11")[1].status).toBe("overdue");
  });
});

describe("helpers", () => {
  it("fills agreement placeholders", () => {
    expect(fillTemplate("{{company}} for {{ client }} ({{unknown}})", { company: "New Visa", client: "Asha" })).toBe("New Visa for Asha ({{unknown}})");
  });
  it("normalises WhatsApp numbers", () => {
    expect(waNumber("+91 98100 11111")).toBe("919810011111");
    expect(waNumber("09810011111")).toBe("919810011111");
    expect(waNumber("9810011111")).toBe("919810011111");
    expect(waNumber("0044 7700 900000")).toBe("447700900000");
    expect(waNumber("12345")).toBeNull();
    expect(waNumber(null)).toBeNull();
  });
  it("adds days across months", () => {
    expect(addDaysIso("2026-12-25", 15)).toBe("2027-01-09");
  });
});

describe("Razorpay signatures", () => {
  it("accepts the right HMAC and rejects others", async () => {
    const body = JSON.stringify({ event: "payment_link.paid" });
    const sig = createHmac("sha256", "whsec").update(body).digest("hex");
    expect(await verifyRazorpaySignature(body, sig, "whsec")).toBe(true);
    expect(await verifyRazorpaySignature(body, sig, "other")).toBe(false);
    expect(await verifyRazorpaySignature(`${body} `, sig, "whsec")).toBe(false);
    expect(await verifyRazorpaySignature(body, null, "whsec")).toBe(false);
    expect(await verifyRazorpaySignature(body, sig, undefined)).toBe(false);
  });
});
