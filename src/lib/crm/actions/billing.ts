"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import { fieldErrorsFrom, type FormState } from "@/lib/forms";
import { getPaymentLinkGateway } from "@/lib/payments/payment-links";
import { createClient } from "@/lib/supabase/server";
import { can, crmAudit, crmAuthorize, dbErrorMessage, DENIED, FAILED, INVALID } from "../auth";
import { fillTemplate, gstSummary } from "../billing";
import { getCrmConfig } from "../config";
import { istToday } from "../dates";
import { money as fmtMoney } from "../format";
import { formValues, money, optDate, optText, positiveMoney, reqText } from "../schemas";
import { sendWhatsAppText } from "../whatsapp";

const canPrice = (viewer: Parameters<typeof can>[0]) => can(viewer, "finance.view") || can(viewer, "payments.edit");
const refresh = (customerId: string) => revalidatePath(`/crm/customers/${customerId}`);

// ---------------------------------------------------------------------------
// Services sold to a customer (line items with GST)
// ---------------------------------------------------------------------------
const itemSchema = z.object({
  customer_id: z.uuid(),
  service_id: z.uuid().optional(),
  description: reqText("Description", 200),
  quantity: z.coerce.number().gt(0, "Quantity must be more than zero").max(10000),
  unit_price: money,
  discount: money.optional(),
  gst_rate: z.coerce.number().min(0).max(28),
  sla_days: z.coerce.number().int("Whole days only").min(0).max(3650).optional(),
});

export async function addCustomerItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("customers.edit");
  if (!viewer || !canPrice(viewer)) return DENIED;
  const parsed = itemSchema.safeParse(formValues(formData, ["customer_id", "service_id", "description", "quantity", "unit_price", "discount", "gst_rate", "sla_days"]));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const d = parsed.data;
  if ((d.discount ?? 0) > d.quantity * d.unit_price) return { status: "error", fieldErrors: { discount: "Discount can't exceed the amount" } };
  const supabase = await createClient();
  let sac: string | null = null;
  if (d.service_id) {
    const { data: svc } = await supabase.from("crm_services").select("sac_code, is_active").eq("id", d.service_id).maybeSingle();
    if (!svc?.is_active) return { status: "error", fieldErrors: { service_id: "This service is no longer available" } };
    sac = svc.sac_code;
  }
  if (!sac) sac = (await getCrmConfig()).gst.default_sac || null;
  const { count } = await supabase.from("crm_customer_items").select("id", { count: "exact", head: true }).eq("customer_id", d.customer_id);
  const { data, error } = await supabase.from("crm_customer_items").insert({
    customer_id: d.customer_id, service_id: d.service_id ?? null, description: d.description, sac_code: sac, quantity: d.quantity,
    unit_price: d.unit_price, discount: d.discount ?? 0, gst_rate: d.gst_rate, sla_days: d.sla_days ?? null, sort_order: (count ?? 0) + 1, created_by: viewer.id,
  }).select("id, total").single();
  if (error || !data) return { status: "error", message: error?.code === "P0001" ? error.message : dbErrorMessage(error) };
  await crmAudit(viewer, "customer.item_added", "customers", d.customer_id, { ...d, total: data.total });
  refresh(d.customer_id);
  return { status: "success", message: "Service added — package amount updated." };
}

export async function removeCustomerItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("customers.edit");
  if (!viewer || !canPrice(viewer)) return DENIED;
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return FAILED;
  const supabase = await createClient();
  const { data: item } = await supabase.from("crm_customer_items").select("*").eq("id", id.data).maybeSingle();
  if (!item) return DENIED;
  const { error } = await supabase.from("crm_customer_items").delete().eq("id", id.data);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, "customer.item_removed", "customers", item.customer_id, item);
  refresh(item.customer_id);
  return { status: "success", message: "Service removed — package amount updated." };
}

// ---------------------------------------------------------------------------
// Payment plan (installments)
// ---------------------------------------------------------------------------
const installmentSchema = z.object({ label: reqText("Label", 80), due_date: optDate, amount: positiveMoney });

export async function savePaymentPlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("payments.edit");
  if (!viewer) return DENIED;
  const customerId = z.uuid().safeParse(formData.get("customer_id"));
  if (!customerId.success) return FAILED;
  const labels = formData.getAll("label"), dues = formData.getAll("due_date"), amounts = formData.getAll("amount");
  const rows: z.infer<typeof installmentSchema>[] = [];
  const fieldErrors: Record<string, string> = {};
  labels.forEach((_, i) => {
    const v = (x: FormDataEntryValue | undefined) => (typeof x === "string" && x.trim() ? x.trim() : undefined);
    const p = installmentSchema.safeParse({ label: v(labels[i]), due_date: v(dues[i]), amount: v(amounts[i]) });
    if (p.success) rows.push(p.data);
    else for (const issue of p.error.issues) fieldErrors[`${String(issue.path[0])}.${i}`] ??= issue.message;
  });
  if (Object.keys(fieldErrors).length) return { ...INVALID, fieldErrors, message: "Each installment needs a label and an amount above zero." };
  if (rows.length > 24) return { status: "error", message: "Use at most 24 installments." };

  const supabase = await createClient();
  const { data: customer } = await supabase.from("crm_customers").select("id, package_amount").eq("id", customerId.data).maybeSingle();
  if (!customer) return DENIED;
  const sum = Math.round(rows.reduce((s, r) => s + r.amount, 0) * 100) / 100;
  const pkg = Number(customer.package_amount);
  if (rows.length && Math.abs(sum - pkg) > 0.5) {
    const cur = (await getCrmConfig()).currency;
    return { status: "error", message: `Installments add up to ${fmtMoney(sum, cur)} but the package is ${fmtMoney(pkg, cur)}. Adjust the amounts so they match.` };
  }
  const { error: delError } = await supabase.from("crm_payment_installments").delete().eq("customer_id", customer.id);
  if (delError) return { status: "error", message: dbErrorMessage(delError) };
  if (rows.length) {
    const { error } = await supabase.from("crm_payment_installments").insert(rows.map((r, i) => ({
      customer_id: customer.id, label: r.label, due_date: r.due_date ?? null, amount: r.amount, sort_order: i + 1, created_by: viewer.id,
    })));
    if (error) return { status: "error", message: dbErrorMessage(error) };
  }
  await crmAudit(viewer, "customer.payment_plan_saved", "payments", customer.id, { installments: rows });
  refresh(customer.id);
  return { status: "success", message: rows.length ? "Payment plan saved." : "Payment plan cleared." };
}

// ---------------------------------------------------------------------------
// Agreements
// ---------------------------------------------------------------------------
export async function generateAgreement(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("customers.edit");
  if (!viewer) return DENIED;
  const customerId = z.uuid().safeParse(formData.get("customer_id"));
  if (!customerId.success) return FAILED;
  const supabase = await createClient();
  const config = await getCrmConfig();
  const [{ data: c }, { data: items }, { data: plan }] = await Promise.all([
    supabase.from("crm_customers").select("*").eq("id", customerId.data).maybeSingle(),
    supabase.from("crm_customer_items").select("description, sac_code, quantity, unit_price, discount, gst_rate, sla_days, taxable_amount, tax_amount, total").eq("customer_id", customerId.data).order("sort_order"),
    supabase.from("crm_payment_installments").select("label, due_date, amount").eq("customer_id", customerId.data).order("sort_order"),
  ]);
  if (!c) return DENIED;
  if (!items?.length && Number(c.package_amount) <= 0) return { status: "error", message: "Add the services (or a package amount) before generating the agreement." };

  const lines = items?.length ? items : [{ description: `Visa consultancy package — ${config.label("visa_category", c.visa_category)}`, sac_code: null, quantity: 1, unit_price: c.package_amount, discount: 0, gst_rate: 0, sla_days: null, taxable_amount: c.package_amount, tax_amount: 0, total: c.package_amount }];
  const gst = gstSummary(lines, config.company.gstin, c.gstin);
  const slaDays = Math.max(0, ...lines.map((l) => Number(l.sla_days ?? 0))) || null;
  const total = fmtMoney(gst.total, config.currency);
  const terms = fillTemplate(config.agreement.terms, {
    company: config.company.name, client: c.full_name, visa: config.label("visa_category", c.visa_category), country: config.label("destination_country", c.destination_country),
    total, customer_id: c.code, reference: c.reference_no ?? "—", sla_days: slaDays ? String(slaDays) : "—", date: istToday(),
  });
  const snapshot = {
    title: config.agreement.title, generated_at: new Date().toISOString(), currency: config.currency,
    company: config.company,
    customer: {
      code: c.code, name: c.full_name, billing_name: c.billing_name, gstin: c.gstin, address: c.address, mobile: c.mobile, email: c.email, reference_no: c.reference_no,
      application_ref: c.application_ref, visa: config.label("visa_category", c.visa_category), country: config.label("destination_country", c.destination_country),
      consultant: config.staffName(c.consultant_id),
    },
    items: lines, gst, installments: plan ?? [],
    sla: { days: slaDays, due_date: c.sla_due_date, note: config.agreement.sla_note },
    terms,
  };
  const { data, error } = await supabase.from("crm_agreements").insert({
    customer_id: c.id, snapshot, total_amount: gst.total, sla_days: slaDays, sla_due_date: c.sla_due_date, generated_by: viewer.id,
  }).select("id, code").single();
  if (error || !data) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, "agreement.generated", "customers", data.id, { code: data.code, customer: c.code, total: gst.total });
  refresh(c.id);
  return { status: "success", message: `Agreement ${data.code} generated.`, data: { id: data.id } };
}

export async function setAgreementStatus(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("customers.edit");
  if (!viewer) return DENIED;
  const parsed = z.object({ id: z.uuid(), status: z.enum(["sent", "signed", "cancelled"]), signed_by_name: optText(120), reason: optText(500) })
    .safeParse(formValues(formData, ["id", "status", "signed_by_name", "reason"]));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const supabase = await createClient();
  const { data: a } = await supabase.from("crm_agreements").select("id, code, status, customer_id").eq("id", parsed.data.id).maybeSingle();
  if (!a) return DENIED;
  if (a.status === "cancelled" || (a.status === "signed" && parsed.data.status !== "cancelled")) return { status: "error", message: `Agreement ${a.code} is already ${a.status}.` };
  const now = new Date().toISOString();
  const patch = parsed.data.status === "sent" ? { status: "sent", sent_at: now }
    : parsed.data.status === "signed" ? { status: "signed", signed_at: now, signed_by_name: parsed.data.signed_by_name ?? null }
    : { status: "cancelled", cancelled_reason: parsed.data.reason ?? null };
  const { error } = await supabase.from("crm_agreements").update(patch).eq("id", a.id);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, `agreement.${parsed.data.status}`, "customers", a.id, { code: a.code, ...patch });
  refresh(a.customer_id);
  revalidatePath(`/crm/customers/${a.customer_id}/agreement/${a.id}`);
  return { status: "success", message: `Agreement ${a.code} marked ${parsed.data.status}.` };
}

// ---------------------------------------------------------------------------
// Online payment links
// ---------------------------------------------------------------------------
export async function createPaymentLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("payments.create");
  if (!viewer) return DENIED;
  const parsed = z.object({ customer_id: z.uuid(), installment_id: z.uuid().optional(), amount: positiveMoney, purpose: optText(200), send_whatsapp: z.literal("on").optional() })
    .safeParse(formValues(formData, ["customer_id", "installment_id", "amount", "purpose", "send_whatsapp"]));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const config = await getCrmConfig();
  const { data: c } = await supabase.from("crm_customers").select("id, code, full_name, email, mobile, whatsapp").eq("id", d.customer_id).maybeSingle();
  if (!c) return DENIED;

  let gateway;
  try { gateway = getPaymentLinkGateway(); } catch (err) { return { status: "error", message: err instanceof Error ? err.message : "Online payments are not configured." }; }
  const expiresAt = new Date(Date.now() + 15 * 86_400_000);
  const { data: link, error } = await supabase.from("crm_payment_links").insert({
    customer_id: c.id, installment_id: d.installment_id ?? null, amount: d.amount, currency: config.currency, purpose: d.purpose ?? null,
    gateway: gateway.id, expires_at: expiresAt.toISOString(), created_by: viewer.id,
  }).select("id, code, token").single();
  if (error || !link) return { status: "error", message: dbErrorMessage(error) };

  const payUrl = `${env.siteUrl.replace(/\/$/, "")}/pay/${link.token}`;
  try {
    const created = await gateway.createLink({
      amount: d.amount, currency: config.currency, reference: link.code,
      description: `${config.company.name} — ${d.purpose ?? "Visa services"} (${c.code})`,
      customer: { name: c.full_name, email: c.email, mobile: c.mobile },
      callbackUrl: payUrl, expiresAt,
    });
    await supabase.from("crm_payment_links").update({ gateway_ref: created.gatewayRef, gateway_url: created.url }).eq("id", link.id);
  } catch (err) {
    await supabase.from("crm_payment_links").update({ status: "failed" }).eq("id", link.id);
    return { status: "error", message: `Payment gateway error: ${err instanceof Error ? err.message : "unknown"}` };
  }
  await crmAudit(viewer, "payment_link.created", "payments", link.id, { code: link.code, customer: c.code, amount: d.amount, gateway: gateway.id });

  let note = "";
  if (d.send_whatsapp) {
    const to = c.whatsapp || c.mobile;
    if (!can(viewer, "whatsapp.create")) note = " (no permission to send WhatsApp messages)";
    else if (!to) note = " (no WhatsApp number on file)";
    else {
      const sent = await sendWhatsAppText({
        to, customerId: c.id, sentBy: viewer.id,
        text: `Hello ${c.full_name.split(" ")[0]}, please use this secure link to pay ${fmtMoney(d.amount, config.currency)}${d.purpose ? ` towards ${d.purpose}` : ""}: ${payUrl}\n— ${config.company.name}`,
      });
      note = sent.ok ? " and sent on WhatsApp" : ` but WhatsApp failed: ${sent.error}`;
    }
  }
  refresh(c.id);
  return { status: "success", message: `Payment link ${link.code} created${note}.`, data: { url: payUrl } };
}

export async function cancelPaymentLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("payments.create");
  if (!viewer) return DENIED;
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return FAILED;
  const supabase = await createClient();
  const { data: link } = await supabase.from("crm_payment_links").select("id, code, status, gateway, gateway_ref, customer_id").eq("id", id.data).maybeSingle();
  if (!link) return DENIED;
  if (link.status !== "active") return { status: "error", message: `Link ${link.code} is ${link.status}.` };
  if (link.gateway_ref && link.gateway === "razorpay") {
    try { await getPaymentLinkGateway().cancelLink(link.gateway_ref); } catch (err) {
      return { status: "error", message: `Couldn't cancel at the gateway: ${err instanceof Error ? err.message : "unknown"}` };
    }
  }
  const { error } = await supabase.from("crm_payment_links").update({ status: "cancelled" }).eq("id", link.id).eq("status", "active");
  if (error) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, "payment_link.cancelled", "payments", link.id, { code: link.code });
  refresh(link.customer_id);
  return { status: "success", message: `Payment link ${link.code} cancelled.` };
}
