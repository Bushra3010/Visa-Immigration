/**
 * Pure billing helpers shared by pages, actions and tests: GST split,
 * payment-plan presets, installment allocation, agreement text and phone
 * normalisation. No I/O here.
 */

export const GST_RATES = [0, 5, 12, 18, 28] as const;
export const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export type LineItem = { taxable_amount: number | string; tax_amount: number | string; total: number | string; gst_rate: number | string };

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * GST breakup. Intra-state supply (supplier and recipient in the same state,
 * by GSTIN state code) is split CGST + SGST; otherwise IGST. Customers without
 * a GSTIN are treated as intra-state (place of supply = supplier's state).
 */
export function gstSummary(items: LineItem[], companyGstin?: string | null, customerGstin?: string | null) {
  const taxable = r2(items.reduce((s, i) => s + Number(i.taxable_amount), 0));
  const tax = r2(items.reduce((s, i) => s + Number(i.tax_amount), 0));
  const total = r2(items.reduce((s, i) => s + Number(i.total), 0));
  const supplierState = companyGstin?.slice(0, 2);
  const recipientState = customerGstin?.slice(0, 2);
  const interState = !!(supplierState && recipientState && supplierState !== recipientState);
  const cgst = interState ? 0 : r2(tax / 2);
  return { taxable, tax, total, interState, igst: interState ? tax : 0, cgst, sgst: interState ? 0 : r2(tax - cgst) };
}

export const PAYMENT_PLANS = [
  { key: "full", label: "Full payment upfront", split: [100], labels: ["Full payment"] },
  { key: "two", label: "2 installments (50% / 50%)", split: [50, 50], labels: ["Advance", "Balance on file submission"] },
  { key: "three", label: "3 installments (40% / 30% / 30%)", split: [40, 30, 30], labels: ["Advance", "On documentation", "On file submission"] },
  { key: "four", label: "4 installments (25% each)", split: [25, 25, 25, 25], labels: ["Advance", "Installment 2", "Installment 3", "Final installment"] },
] as const;

/** Splits a total by percentages; rounding goes to the last installment so the parts always add up. */
export function splitAmount(total: number, percents: readonly number[]) {
  const parts = percents.map((p) => Math.floor((total * p) / 100));
  parts[parts.length - 1] = r2(total - parts.slice(0, -1).reduce((a, b) => a + b, 0));
  return parts;
}

export type Installment = { id: string; label: string; due_date: string | null; amount: number | string; sort_order?: number };
export type InstallmentStatus = "paid" | "partial" | "due" | "overdue" | "upcoming";

/** Allocates the amount received to installments in order (oldest first). */
export function allocateInstallments<T extends Installment>(installments: T[], received: number, today: string) {
  let left = received;
  return installments.map((i) => {
    const amount = Number(i.amount);
    const paid = r2(Math.min(amount, Math.max(0, left)));
    left = r2(left - paid);
    const outstanding = r2(amount - paid);
    const status: InstallmentStatus =
      outstanding <= 0 ? "paid"
      : i.due_date && i.due_date < today ? "overdue"
      : paid > 0 ? "partial"
      : !i.due_date || i.due_date === today ? "due"
      : "upcoming";
    return { ...i, amount, paid, outstanding, status };
  });
}

/** Replaces {{placeholders}} in agreement terms; unknown placeholders are left visible. */
export function fillTemplate(text: string, values: Record<string, string>) {
  return text.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, key: string) => (key in values ? values[key] : m));
}

/** WhatsApp number in international digits; 10-digit numbers are taken as Indian. */
export function waNumber(phone: string | null | undefined, defaultCountry = "91") {
  let d = (phone ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10) d = defaultCountry + d;
  return /^[0-9]{11,15}$/.test(d) ? d : null;
}

/** IST date (YYYY-MM-DD) plus n days. */
export function addDaysIso(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
