import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileDown, FileSignature, Link2, Phone, Printer, Receipt, Trash2 } from "lucide-react";
import { Empty, KV, PageHeader, Panel, StatCard, StatusPill, Table, Tabs, TBody, Td, THead, Th, TintBadge, Tr } from "@/components/crm/blocks";
import { AddItemForm, CopyButton, MarkAgreementSigned, PaymentLinkForm, PaymentPlanEditor, type ServiceOption } from "@/components/crm/billing";
import { ClientProfilePanel, type ClientProfileRow } from "@/components/crm/client-profile-panel";
import { CustomerEditForm, NewApplicationModal, PaymentForm } from "@/components/crm/customer-forms";
import { ActionButton, ConfirmButton, CrmForm } from "@/components/crm/interactive";
import { WhatsAppComposer, WhatsAppThread, type WaMessage } from "@/components/crm/whatsapp";
import { DocumentUpload, FollowUpForm } from "@/components/crm/record-actions";
import { DocumentList, FollowUpList, staffOptions, type DocumentView, type FollowUpView } from "@/components/crm/records";
import { buttonClass } from "@/components/ui/button";
import { cancelPaymentLink, generateAgreement, removeCustomerItem, setAgreementStatus } from "@/lib/crm/actions/billing";
import { deleteCustomer, deletePayment } from "@/lib/crm/actions/customers";
import { allocateInstallments, gstSummary } from "@/lib/crm/billing";
import { istToday, nowMs } from "@/lib/crm/dates";
import { env } from "@/lib/env";
import { paymentLinkGatewayId } from "@/lib/payments/payment-links";
import { whatsappTemplates } from "@/lib/crm/whatsapp";
import { isWhatsAppConfigured, whatsappGateway } from "@/lib/whatsapp/gateway";
import { can, requireCrm } from "@/lib/crm/auth";
import { getCrmConfig } from "@/lib/crm/config";
import { fmtDate, fmtDateTime, money } from "@/lib/crm/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Customer" };

// The consultancy SLA is met once the file has been submitted to the embassy.
const SLA_MET_STATUSES = ["application_submitted", "appointment_scheduled", "biometrics_completed", "embassy_processing", "approved", "rejected", "withdrawn"];

const titleCaseGateway = (g: string) => g.charAt(0).toUpperCase() + g.slice(1);

export default async function CustomerPage({ params, searchParams }: PageProps<"/crm/customers/[id]">) {
  const viewer = await requireCrm("customers.view");
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const config = await getCrmConfig();
  const { data: c } = await supabase.from("crm_customers").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();

  const fin = can(viewer, "finance.view") || can(viewer, "payments.view");
  const canPrice = can(viewer, "customers.edit") && (can(viewer, "finance.view") || can(viewer, "payments.edit"));
  const none = Promise.resolve({ data: [] as never[] });
  const tab = typeof sp.tab === "string" ? sp.tab : "overview";
  const [items, plan, links, agreements, services, wa] = await Promise.all([
    supabase.from("crm_customer_items").select("id, service_id, description, sac_code, quantity, unit_price, discount, gst_rate, sla_days, taxable_amount, tax_amount, total").eq("customer_id", id).order("sort_order"),
    can(viewer, "payments.view") ? supabase.from("crm_payment_installments").select("id, label, due_date, amount, sort_order").eq("customer_id", id).order("sort_order") : none,
    can(viewer, "payments.view") ? supabase.from("crm_payment_links").select("id, code, token, amount, purpose, status, gateway, expires_at, paid_at, created_at, payment_id").eq("customer_id", id).order("created_at", { ascending: false }).limit(50) : none,
    supabase.from("crm_agreements").select("id, code, status, total_amount, sla_days, sla_due_date, created_at, sent_at, signed_at, signed_by_name, generated_by").eq("customer_id", id).order("created_at", { ascending: false }),
    canPrice && tab === "billing" ? supabase.from("crm_services").select("id, code, name, unit_price, gst_rate, sla_days, track_stock, stock_qty").eq("is_active", true).order("name") : none,
    can(viewer, "whatsapp.view") ? supabase.from("crm_whatsapp_messages").select("id, direction, body, status, error, created_at, sent_by, contact_name").or(`customer_id.eq.${id},lead_id.eq.${c.lead_id}`).order("created_at", { ascending: false }).limit(200) : none,
  ]);
  const [apps, payments, docs, followUps, expenses] = await Promise.all([
    can(viewer, "applications.view") ? supabase.from("crm_applications").select("id, code, visa_type, destination_country, status, submission_date, appointment_at, decision_date, consultant_id, created_at").eq("customer_id", id).order("created_at", { ascending: false }) : Promise.resolve({ data: [] }),
    can(viewer, "payments.view") ? supabase.from("crm_payments").select("*").eq("customer_id", id).order("paid_on", { ascending: false }).order("created_at", { ascending: false }) : Promise.resolve({ data: [] }),
    can(viewer, "documents.view") ? supabase.from("crm_documents").select("id, doc_type, title, file_name, mime_type, size_bytes, status, remarks, uploaded_by, created_at, verified_by, verified_at, application:crm_applications(id, code)").or(`customer_id.eq.${id},lead_id.eq.${c.lead_id}`).order("created_at", { ascending: false }) : Promise.resolve({ data: [] }),
    supabase.from("crm_follow_ups").select("id, title, type, notes, due_at, status, outcome, assigned_to, completed_at, created_by").or(`customer_id.eq.${id},lead_id.eq.${c.lead_id}`).order("due_at", { ascending: false }),
    can(viewer, "expenses.view") ? supabase.from("crm_expenses").select("id, code, title, category, amount, expense_date, status").eq("customer_id", id).order("expense_date", { ascending: false }) : Promise.resolve({ data: [] }),
  ]);

  // The profile holds passport and family details, so customers.view alone isn't enough (same rule as RLS).
  const canSeeProfile = can(viewer, "documents.view") || can(viewer, "customers.edit");
  const canManageLink = can(viewer, "customers.edit") || can(viewer, "customers.create");
  const { data: profile } = canSeeProfile
    ? await supabase.from("crm_client_profiles").select("token, status, expires_at, data, declaration, first_opened_at, last_saved_at, submitted_at").eq("customer_id", id).maybeSingle()
    : { data: null };

  const staff = staffOptions(config);
  const opts = (kind: "visa_category" | "destination_country" | "document_type" | "payment_mode" | "application_status") => config.options[kind].filter((o) => o.is_active).map((o) => ({ value: o.key, label: o.label }));
  const appOpts = (apps.data ?? []).map((a) => ({ value: a.id, label: `${a.code} — ${config.label("destination_country", a.destination_country)}` }));
  const customFields = config.customFields.filter((f) => f.entity === "customer");
  const appFields = config.customFields.filter((f) => f.entity === "application");
  const balance = Number(c.balance);
  const today = istToday();
  const gst = gstSummary(items.data ?? [], config.company.gstin, c.gstin);
  const schedule = allocateInstallments((plan.data ?? []) as { id: string; label: string; due_date: string | null; amount: number }[], Number(c.amount_received), today);
  const nextDue = schedule.find((i) => i.outstanding > 0);
  const slaOverdue = c.sla_due_date && c.sla_due_date < today && !SLA_MET_STATUSES.includes(c.application_status ?? "");
  const siteUrl = env.siteUrl.replace(/\/$/, "");
  let waDisabled: string | null = null;
  if (tab === "whatsapp") {
    if (!isWhatsAppConfigured()) waDisabled = "WhatsApp gateway isn't configured yet — see CRM → WhatsApp.";
    else waDisabled = await whatsappGateway.status().then((st) => (st.state === "open" ? null : "WhatsApp is not connected — link the company number in CRM → WhatsApp."), () => "WhatsApp gateway is unreachable.");
  }
  const waMessages: WaMessage[] = (wa.data ?? []).map((m: { id: string; direction: "in" | "out"; body: string | null; status: string; error: string | null; created_at: string; sent_by: string | null; contact_name: string | null }) => ({ ...m, sender: m.sent_by ? config.staffName(m.sent_by) : null }));

  return (
    <>
      <PageHeader back={{ href: "/crm/customers", label: "Customers" }}
        title={<span className="flex flex-wrap items-center gap-2">{c.full_name}{fin && <StatusPill status={c.payment_status} />}</span>}
        description={<span className="font-mono">{c.code} · Lead <Link className="text-brand-700 hover:underline" href={`/crm/leads/${c.lead_id}`}>{c.lead_code}</Link>{c.reference_no && <> · Ref {c.reference_no}</>}{c.application_ref && <> · App. ref {c.application_ref}</>}{c.sla_due_date && <> · <span className={slaOverdue ? "font-sans font-semibold text-danger" : "font-sans"}>SLA {slaOverdue ? "overdue since" : "due"} {fmtDate(c.sla_due_date)}</span></>}</span>}
        actions={<>
          {c.mobile && <a href={`tel:${c.mobile}`} className={buttonClass("secondary", "sm")}><Phone className="size-4" />Call</a>}
          {canSeeProfile && canManageLink && <Link href={`/crm/customers/${id}?tab=profile`} className={buttonClass(profile ? "secondary" : "primary", "sm")}><Link2 className="size-4" />Client link</Link>}
          {can(viewer, "customers.edit") && <CustomerEditForm values={c} staff={staff} visas={opts("visa_category")} countries={opts("destination_country")} customFields={customFields} canEditPackage={can(viewer, "finance.view") || can(viewer, "payments.edit")} currency={config.currency} packageFromServices={(items.data ?? []).length > 0} />}
          {can(viewer, "payments.create") && <PaymentForm customerId={id} modes={opts("payment_mode")} applications={appOpts} staff={staff} viewerId={viewer.id} currency={config.currency} balance={balance} />}
          {can(viewer, "customers.delete") && (
            <ConfirmButton action={deleteCustomer} fields={{ id }} title="Delete customer?" message="Only possible when the customer has no payments or applications. The original lead stays in the pipeline." confirmLabel="Delete" requireReason="Reason (required)"><Trash2 className="size-4" /></ConfirmButton>
          )}
        </>} />

      {fin && (
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total package" value={money(c.package_amount, config.currency)} tone="brand" />
          <StatCard label="Amount received" value={money(c.amount_received, config.currency)} tone="green" hint={`${(payments.data ?? []).length} payment${(payments.data ?? []).length === 1 ? "" : "s"}`} />
          <StatCard label="Remaining balance" value={<span className={balance > 0 ? "text-danger" : ""}>{money(balance, config.currency)}</span>} tone={balance > 0 ? "red" : "green"} />
          <StatCard label="Application status" value={<span className="text-base">{c.application_status ? config.label("application_status", c.application_status) : "—"}</span>} tone="violet" />
        </div>
      )}

      <Tabs base={`/crm/customers/${id}`} params={sp} active={tab} tabs={[
        { key: "overview", label: "Overview" },
        ...(canSeeProfile ? [{ key: "profile", label: "Client profile" }] : []),
        ...(fin ? [{ key: "billing", label: "Services & billing", count: items.data?.length ?? 0 }] : []),
        ...(can(viewer, "payments.view") ? [{ key: "payments", label: "Payments", count: payments.data?.length ?? 0 }] : []),
        { key: "agreements", label: "Agreements", count: agreements.data?.length ?? 0 },
        ...(can(viewer, "whatsapp.view") ? [{ key: "whatsapp", label: "WhatsApp", count: waMessages.length }] : []),
        ...(can(viewer, "applications.view") ? [{ key: "applications", label: "Visa applications", count: apps.data?.length ?? 0 }] : []),
        ...(can(viewer, "documents.view") ? [{ key: "documents", label: "Documents", count: docs.data?.length ?? 0 }] : []),
        { key: "followups", label: "Follow-ups", count: (followUps.data ?? []).filter((f) => f.status === "pending").length },
        ...(can(viewer, "expenses.view") ? [{ key: "expenses", label: "Expenses", count: expenses.data?.length ?? 0 }] : []),
      ]} />

      {tab === "overview" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Customer details" className="lg:col-span-2">
            <KV items={[
              { label: "Customer ID", value: <span className="font-mono">{c.code}</span> }, { label: "Lead ID", value: <Link href={`/crm/leads/${c.lead_id}`} className="font-mono text-brand-700">{c.lead_code}</Link> },
              { label: "Name", value: c.full_name }, { label: "Mobile", value: c.mobile }, { label: "WhatsApp", value: c.whatsapp }, { label: "Email", value: c.email },
              { label: "Visa category", value: config.label("visa_category", c.visa_category) }, { label: "Destination", value: config.label("destination_country", c.destination_country) },
              { label: "Consultant", value: config.staffName(c.consultant_id) }, { label: "Application ref no.", value: c.application_ref },
              { label: "Reference no.", value: c.reference_no }, { label: "GSTIN", value: c.gstin ? <span className="font-mono">{c.gstin}</span> : null }, { label: "Billing name", value: c.billing_name },
              { label: "SLA due", value: c.sla_due_date ? <span className={slaOverdue ? "font-semibold text-danger" : ""}>{fmtDate(c.sla_due_date)}{slaOverdue ? " (overdue)" : ""}</span> : null },
              { label: "Conversion date", value: fmtDate(c.converted_at) }, { label: "Address", value: c.address },
              ...customFields.map((f) => ({ label: f.label, value: (() => { const v = (c.custom_fields ?? {})[f.key]; return v === true ? "Yes" : v === false ? "No" : v === undefined ? null : String(v); })() })),
            ]} />
            {c.notes && <p className="mt-4 whitespace-pre-line rounded-xl bg-canvas p-3 text-sm">{c.notes}</p>}
          </Panel>
          <Panel title="Applications">
            {(apps.data ?? []).length ? (
              <ul className="space-y-2">{(apps.data ?? []).map((a) => (
                <li key={a.id}><Link href={`/crm/applications/${a.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 hover:bg-canvas">
                  <span><span className="font-mono text-xs text-muted">{a.code}</span><br /><span className="text-sm font-medium">{config.label("destination_country", a.destination_country)}</span></span>
                  <TintBadge color={config.color("application_status", a.status)}>{config.label("application_status", a.status)}</TintBadge>
                </Link></li>
              ))}</ul>
            ) : <p className="text-sm text-muted">No visa applications yet.</p>}
          </Panel>
        </div>
      )}

      {tab === "profile" && canSeeProfile && (
        <ClientProfilePanel customer={c} profile={profile as ClientProfileRow | null} company={config.company.name} canManage={canManageLink}
          canSend={canManageLink && can(viewer, "whatsapp.create") && isWhatsAppConfigured()} now={nowMs()} />
      )}

      {tab === "billing" && fin && (
        <div className="space-y-4">
          <Panel title="Services & GST" description={gst.interState ? "Inter-state supply — IGST applies (customer GSTIN is from another state)." : "Prices exclude GST; CGST + SGST apply (intra-state)."}
            action={canPrice && <AddItemForm customerId={id} services={(services.data ?? []) as ServiceOption[]} currency={config.currency} defaultRate={config.gst.default_rate} />} bodyClassName="p-0">
            {(items.data ?? []).length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead className="border-b border-line bg-canvas/70 text-left text-[11px] uppercase tracking-wider text-muted"><tr>
                    <th className="px-4 py-2.5">Service</th><th className="px-4 py-2.5">SAC</th><th className="px-4 py-2.5 text-right">Qty</th><th className="px-4 py-2.5 text-right">Rate</th><th className="px-4 py-2.5 text-right">Discount</th><th className="px-4 py-2.5 text-right">Taxable</th><th className="px-4 py-2.5 text-right">GST</th><th className="px-4 py-2.5 text-right">Total</th><th className="px-4 py-2.5">SLA</th><th />
                  </tr></thead>
                  <tbody className="divide-y divide-line">{(items.data ?? []).map((i) => (
                    <tr key={i.id}>
                      <td className="px-4 py-2.5 font-medium">{i.description}</td>
                      <td className="px-4 py-2.5 font-mono text-xs">{i.sac_code ?? "—"}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{Number(i.quantity)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{money(i.unit_price, config.currency)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{Number(i.discount) ? money(i.discount, config.currency) : "—"}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{money(i.taxable_amount, config.currency)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{money(i.tax_amount, config.currency)} <span className="text-xs text-muted">({Number(i.gst_rate)}%)</span></td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{money(i.total, config.currency)}</td>
                      <td className="px-4 py-2.5 text-xs">{i.sla_days !== null ? `${i.sla_days} days` : "—"}</td>
                      <td className="px-4 py-2.5 text-right">{canPrice && <ConfirmButton action={removeCustomerItem} fields={{ id: i.id }} title={`Remove ${i.description}?`} message="The package amount is recalculated. Stock is returned for stock-tracked items." confirmLabel="Remove"><Trash2 className="size-4" /></ConfirmButton>}</td>
                    </tr>
                  ))}</tbody>
                  <tfoot className="border-t border-line bg-canvas/50 text-sm">
                    <tr><td className="px-4 py-1.5 text-muted" colSpan={7}>Taxable value</td><td className="px-4 py-1.5 text-right tabular-nums">{money(gst.taxable, config.currency)}</td><td colSpan={2} /></tr>
                    {gst.interState
                      ? <tr><td className="px-4 py-1.5 text-muted" colSpan={7}>IGST</td><td className="px-4 py-1.5 text-right tabular-nums">{money(gst.igst, config.currency)}</td><td colSpan={2} /></tr>
                      : <><tr><td className="px-4 py-1.5 text-muted" colSpan={7}>CGST</td><td className="px-4 py-1.5 text-right tabular-nums">{money(gst.cgst, config.currency)}</td><td colSpan={2} /></tr>
                        <tr><td className="px-4 py-1.5 text-muted" colSpan={7}>SGST</td><td className="px-4 py-1.5 text-right tabular-nums">{money(gst.sgst, config.currency)}</td><td colSpan={2} /></tr></>}
                    <tr className="font-semibold"><td className="px-4 py-2" colSpan={7}>Package total (incl. GST)</td><td className="px-4 py-2 text-right tabular-nums">{money(gst.total, config.currency)}</td><td className="px-4 py-2 text-xs font-normal" colSpan={2}>{c.sla_due_date ? <>SLA due {fmtDate(c.sla_due_date)}</> : null}</td></tr>
                  </tfoot>
                </table>
              </div>
            ) : <Empty title="No services added" description={`The package amount (${money(c.package_amount, config.currency)}) was entered manually. Add services from the catalogue to calculate it with GST and SLA.`} />}
          </Panel>

          {can(viewer, "payments.view") && (
            <Panel title="Payment plan" description={nextDue ? `Next: ${nextDue.label} — ${money(nextDue.outstanding, config.currency)}${nextDue.due_date ? ` due ${fmtDate(nextDue.due_date)}` : ""}` : schedule.length ? "All installments paid." : "Split the package into installments with due dates."}
              action={<div className="flex flex-wrap gap-2">
                {can(viewer, "payments.edit") && <PaymentPlanEditor customerId={id} packageAmount={Number(c.package_amount)} currency={config.currency} today={today} initial={schedule.map((i) => ({ label: i.label, due_date: i.due_date, amount: i.amount }))} />}
                {can(viewer, "payments.create") && balance > 0 && <PaymentLinkForm customerId={id} currency={config.currency} suggested={nextDue?.outstanding ?? balance} gateway={paymentLinkGatewayId()} canWhatsApp={can(viewer, "whatsapp.create")}
                  installments={schedule.filter((i) => i.outstanding > 0).map((i) => ({ value: i.id, label: `${i.label} — ${money(i.outstanding, config.currency)}`, amount: i.outstanding }))} />}
              </div>} bodyClassName="p-0">
              {schedule.length ? (
                <Table className="rounded-none border-0 shadow-none" minWidth={600}>
                  <THead><Th>Installment</Th><Th>Due date</Th><Th className="text-right">Amount</Th><Th className="text-right">Paid</Th><Th className="text-right">Outstanding</Th><Th>Status</Th></THead>
                  <TBody>{schedule.map((i) => (
                    <Tr key={i.id}>
                      <Td className="font-medium">{i.label}</Td><Td className="text-xs">{fmtDate(i.due_date)}</Td>
                      <Td className="text-right tabular-nums">{money(i.amount, config.currency)}</Td><Td className="text-right tabular-nums">{money(i.paid, config.currency)}</Td>
                      <Td className="text-right font-semibold tabular-nums">{money(i.outstanding, config.currency)}</Td><Td><StatusPill status={i.status} /></Td>
                    </Tr>
                  ))}</TBody>
                </Table>
              ) : <p className="px-5 py-4 text-sm text-muted">No payment plan yet{balance > 0 ? ` — ${money(balance, config.currency)} outstanding` : ""}.</p>}
            </Panel>
          )}

          {can(viewer, "payments.view") && (links.data ?? []).length > 0 && (
            <Panel title="Online payment links" description="Paid links create a receipt automatically." bodyClassName="p-0">
              <ul className="divide-y divide-line">{(links.data ?? []).map((l) => {
                const expired = l.status === "active" && l.expires_at && new Date(l.expires_at) < new Date();
                const url = `${siteUrl}/pay/${l.token}`;
                return (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span><span className="font-mono text-xs text-muted">{l.code}</span> · <b className="tabular-nums">{money(l.amount, config.currency)}</b>{l.purpose && <> · {l.purpose}</>}<br />
                      <span className="text-xs text-muted">{l.gateway === "mock" ? "Test mode" : titleCaseGateway(l.gateway)} · created {fmtDateTime(l.created_at)}{l.paid_at && <> · paid {fmtDateTime(l.paid_at)}</>}</span></span>
                    <span className="flex flex-wrap items-center gap-2">
                      <StatusPill status={expired ? "expired" : l.status} />
                      {l.status === "active" && !expired && <><CopyButton text={url} /><a href={url} target="_blank" rel="noopener" className={buttonClass("ghost", "sm")}>Open</a></>}
                      {l.status === "active" && !expired && can(viewer, "payments.create") && <ConfirmButton action={cancelPaymentLink} fields={{ id: l.id }} title={`Cancel ${l.code}?`} message="The client will no longer be able to pay with this link." confirmLabel="Cancel link">Cancel</ConfirmButton>}
                    </span>
                  </li>
                );
              })}</ul>
            </Panel>
          )}
        </div>
      )}

      {tab === "agreements" && (
        <Panel title="Service agreements" description="Each agreement is a snapshot of the services, fees (with GST), payment plan, SLA and terms at the time it was generated."
          action={can(viewer, "customers.edit") && <CrmForm action={generateAgreement} submitLabel="Generate agreement" pendingLabel="Generating…" className="space-y-0"><input type="hidden" name="customer_id" value={id} /></CrmForm>} bodyClassName="p-0">
          {(agreements.data ?? []).length ? (
            <ul className="divide-y divide-line">{(agreements.data ?? []).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <span><Link href={`/crm/customers/${id}/agreement/${a.id}`} className="font-mono font-semibold text-brand-700">{a.code}</Link>{fin && <> · <b className="tabular-nums">{money(a.total_amount, config.currency)}</b></>}{a.sla_days ? <> · SLA {a.sla_days} days</> : null}<br />
                  <span className="text-xs text-muted">Generated {fmtDateTime(a.created_at)} by {config.staffName(a.generated_by)}{a.signed_at && <> · signed {fmtDate(a.signed_at)}{a.signed_by_name ? ` by ${a.signed_by_name}` : ""}</>}</span></span>
                <span className="flex flex-wrap items-center gap-2">
                  <StatusPill status={a.status} />
                  <Link href={`/crm/customers/${id}/agreement/${a.id}`} className={buttonClass("secondary", "sm")}><FileSignature className="size-4" />View / print</Link>
                  {can(viewer, "customers.edit") && a.status === "draft" && <ActionButton action={setAgreementStatus} fields={{ id: a.id, status: "sent" }}>Mark sent</ActionButton>}
                  {can(viewer, "customers.edit") && (a.status === "draft" || a.status === "sent") && <MarkAgreementSigned id={a.id} defaultName={c.billing_name || c.full_name} />}
                  {can(viewer, "customers.edit") && a.status !== "cancelled" && <ConfirmButton action={setAgreementStatus} fields={{ id: a.id, status: "cancelled" }} title={`Cancel ${a.code}?`} message="The agreement stays on record as cancelled. Generate a new one if the services or fees changed." confirmLabel="Cancel agreement" requireReason="Reason">Cancel</ConfirmButton>}
                </span>
              </li>
            ))}</ul>
          ) : <Empty title="No agreements yet" description="Add the services and payment plan first, then generate the agreement to print or save as PDF." icon={<FileSignature className="size-6" />} />}
        </Panel>
      )}

      {tab === "whatsapp" && can(viewer, "whatsapp.view") && (
        <Panel title="WhatsApp" description={c.whatsapp || c.mobile ? `Chat with ${c.whatsapp || c.mobile}` : "No WhatsApp / mobile number on file."}>
          <div className="space-y-4">
            <WhatsAppThread messages={waMessages} emptyHint="No WhatsApp messages with this client yet." />
            {can(viewer, "whatsapp.create") && (c.whatsapp || c.mobile) && (
              <WhatsAppComposer customerId={id} disabledReason={waDisabled}
                templates={whatsappTemplates({ name: c.full_name, company: config.company.name, customerCode: c.code, balance: balance > 0 && fin ? money(balance, config.currency) : null })} />
            )}
          </div>
        </Panel>
      )}

      {tab === "payments" && (
        <Panel title="Payment history" description="Customer payments only — business expenses are tracked separately." bodyClassName="p-0">
          {(payments.data ?? []).length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b border-line bg-canvas/70 text-left text-[11px] uppercase tracking-wider text-muted"><tr>
                  <th className="px-4 py-2.5">Receipt</th><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5">Type</th><th className="px-4 py-2.5">Mode</th><th className="px-4 py-2.5">Transaction ref</th><th className="px-4 py-2.5">Received by</th><th className="px-4 py-2.5 text-right">Amount</th><th className="px-4 py-2.5" />
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {(payments.data ?? []).map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-mono text-xs">{p.code}</td>
                      <td className="px-4 py-2.5">{fmtDate(p.paid_on)}</td>
                      <td className="px-4 py-2.5"><StatusPill status={p.payment_type} /></td>
                      <td className="px-4 py-2.5">{config.label("payment_mode", p.payment_mode)}</td>
                      <td className="px-4 py-2.5 font-mono text-xs">{p.transaction_ref ?? "—"}</td>
                      <td className="px-4 py-2.5 text-xs">{config.staffName(p.received_by)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{money(p.amount, config.currency)}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex justify-end gap-1">
                          <Link href={`/crm/customers/${id}/receipt/${p.id}`} className={buttonClass("secondary", "sm")} title="Receipt"><Printer className="size-4" />Receipt</Link>
                          {p.proof_path && <a href={`/api/crm/files/payment/${p.id}`} target="_blank" rel="noopener" className={buttonClass("ghost", "sm")} title="Payment proof"><FileDown className="size-4" /></a>}
                          {can(viewer, "payments.edit") && <PaymentForm customerId={id} payment={p} modes={opts("payment_mode")} applications={appOpts} staff={staff} viewerId={viewer.id} currency={config.currency} />}
                          {can(viewer, "payments.delete") && <ConfirmButton action={deletePayment} fields={{ id: p.id }} title={`Delete receipt ${p.code}?`} message="The customer's received amount and balance are recalculated. This is recorded in the audit log." confirmLabel="Delete" requireReason="Reason (required)"><Trash2 className="size-4" /></ConfirmButton>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-line bg-canvas/50 text-sm font-semibold"><tr>
                  <td className="px-4 py-2.5" colSpan={6}>Total received</td><td className="px-4 py-2.5 text-right tabular-nums">{money(c.amount_received, config.currency)}</td><td />
                </tr></tfoot>
              </table>
            </div>
          ) : <Empty title="No payments recorded" description="Record the advance, installments and final payment to track the balance." icon={<Receipt className="size-6" />} />}
        </Panel>
      )}

      {tab === "applications" && (
        <Panel title="Visa applications" action={can(viewer, "applications.create") && (
          <NewApplicationModal customerId={id} statuses={opts("application_status")} visas={opts("visa_category")} countries={opts("destination_country")} staff={staff} customFields={appFields}
            defaults={{ visa_type: c.visa_category, destination_country: c.destination_country, consultant_id: c.consultant_id, status: "not_started" }} />
        )} bodyClassName="p-0">
          {(apps.data ?? []).length ? (
            <Table className="rounded-none border-0 shadow-none" minWidth={720}>
              <THead><Th>Application</Th><Th>Visa / destination</Th><Th>Status</Th><Th>Submitted</Th><Th>Appointment</Th><Th>Decision</Th><Th>Consultant</Th></THead>
              <TBody>{(apps.data ?? []).map((a) => (
                <Tr key={a.id}>
                  <Td><Link href={`/crm/applications/${a.id}`} className="font-mono font-semibold text-brand-700">{a.code}</Link></Td>
                  <Td className="text-xs">{config.label("visa_category", a.visa_type)}<br /><span className="text-muted">{config.label("destination_country", a.destination_country)}</span></Td>
                  <Td><TintBadge color={config.color("application_status", a.status)}>{config.label("application_status", a.status)}</TintBadge></Td>
                  <Td className="text-xs">{fmtDate(a.submission_date)}</Td><Td className="text-xs">{fmtDateTime(a.appointment_at)}</Td><Td className="text-xs">{fmtDate(a.decision_date)}</Td>
                  <Td className="text-xs">{config.staffName(a.consultant_id)}</Td>
                </Tr>
              ))}</TBody>
            </Table>
          ) : <Empty title="No visa applications" description="A customer can have several applications (e.g. family members or multiple countries)." />}
        </Panel>
      )}

      {tab === "documents" && (
        <Panel title="Documents" description="Includes files uploaded while this customer was a lead." action={can(viewer, "documents.create") && <DocumentUpload customerId={id} docTypes={opts("document_type")} applications={appOpts} />} bodyClassName="px-4 py-1 sm:px-5">
          <DocumentList docs={(docs.data ?? []) as unknown as DocumentView[]} config={config} viewer={viewer} />
        </Panel>
      )}

      {tab === "followups" && (
        <div className="space-y-4">
          {can(viewer, "customers.edit") && <Panel title="Schedule a follow-up"><FollowUpForm customerId={id} staff={staff} canAssign={can(viewer, "leads.assign")} viewerId={viewer.id} defaultTitle={`Follow up with ${c.full_name}`} /></Panel>}
          <Panel bodyClassName="px-4 py-1 sm:px-5"><FollowUpList items={(followUps.data ?? []) as FollowUpView[]} config={config} viewer={viewer} /></Panel>
        </div>
      )}

      {tab === "expenses" && (
        <Panel title="Customer-related expenses" description="Embassy fees, documentation charges etc. booked against this customer." action={<Link href={`/crm/expenses?customer=${id}`} className="text-sm font-medium text-brand-700">Open in Expenses</Link>} bodyClassName="p-0">
          {(expenses.data ?? []).length ? (
            <ul className="divide-y divide-line">{(expenses.data ?? []).map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span><span className="font-mono text-xs text-muted">{e.code}</span> · {e.title}<br /><span className="text-xs text-muted">{config.label("expense_category", e.category)} · {fmtDate(e.expense_date)}</span></span>
                <span className="text-right"><span className="font-semibold tabular-nums">{money(e.amount, config.currency)}</span><br /><StatusPill status={e.status} /></span>
              </li>
            ))}</ul>
          ) : <Empty title="No expenses linked to this customer" />}
        </Panel>
      )}
    </>
  );
}
