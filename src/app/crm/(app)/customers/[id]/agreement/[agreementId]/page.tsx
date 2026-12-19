import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import logo from "../../../../../../../../public/Images/logo-cropped.png";
import { PageHeader, StatusPill } from "@/components/crm/blocks";
import { PrintButton } from "@/components/crm/interactive";
import { requireCrm } from "@/lib/crm/auth";
import type { Company } from "@/lib/crm/config";
import { amountInWords, fmtDate, money } from "@/lib/crm/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Service agreement" };

type Snapshot = {
  title: string; generated_at: string; currency: string; company: Company;
  customer: { code: string; name: string; billing_name: string | null; gstin: string | null; address: string | null; mobile: string | null; email: string | null; reference_no: string | null; application_ref: string | null; visa: string; country: string; consultant: string };
  items: { description: string; sac_code: string | null; quantity: number; unit_price: number; discount: number; gst_rate: number; sla_days: number | null; taxable_amount: number; tax_amount: number; total: number }[];
  gst: { taxable: number; tax: number; total: number; interState: boolean; igst: number; cgst: number; sgst: number };
  installments: { label: string; due_date: string | null; amount: number }[];
  sla: { days: number | null; due_date: string | null; note: string };
  terms: string;
};

export default async function AgreementPage({ params }: PageProps<"/crm/customers/[id]/agreement/[agreementId]">) {
  await requireCrm("customers.view");
  const { id, agreementId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(agreementId)) notFound();
  const supabase = await createClient();
  const { data: a } = await supabase.from("crm_agreements").select("*").eq("id", agreementId).eq("customer_id", id).maybeSingle();
  if (!a) notFound();
  const s = a.snapshot as Snapshot;
  const cur = s.currency;
  const company = s.company;
  const cu = s.customer;

  return (
    <>
      <div className="print:hidden">
        <PageHeader back={{ href: `/crm/customers/${id}?tab=agreements`, label: cu.name }} title={<span className="flex items-center gap-2">Agreement {a.code}<StatusPill status={a.status} /></span>} actions={<PrintButton />} />
        <p className="-mt-3 mb-4 text-sm text-muted">Use “Print / Save PDF” and choose “Save as PDF” to download or share with the client for signature.</p>
      </div>
      <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-8 text-[13px] leading-relaxed shadow-xs print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        {a.status === "cancelled" && <p className="mb-4 rounded-lg border-2 border-red-300 p-2 text-center font-bold uppercase tracking-widest text-red-600">Cancelled</p>}
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-brand-600 pb-5">
          <div>
            {company.logo_url
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={company.logo_url} alt={company.name} className="h-12 w-auto" />
              : <Image src={logo} alt={company.name} height={48} style={{ width: "auto", height: 48 }} />}
            <p className="mt-2 text-base font-bold">{company.name}</p>
            {company.address && <p className="max-w-xs text-xs text-ink-soft">{company.address}</p>}
            <p className="text-xs text-ink-soft">{[company.phone, company.email, company.website].filter(Boolean).join(" · ")}</p>
            {company.gstin && <p className="text-xs text-ink-soft">GSTIN: {company.gstin}</p>}
          </div>
          <div className="text-right">
            <p className="text-xl font-black uppercase tracking-wide text-brand-700">{s.title}</p>
            <p className="mt-2">Agreement no. <b className="font-mono">{a.code}</b></p>
            <p>Date: <b>{fmtDate(s.generated_at)}</b></p>
          </div>
        </header>

        <section className="grid gap-6 py-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Client</p>
            <p className="mt-1 text-base font-semibold">{cu.billing_name || cu.name}</p>
            {cu.billing_name && cu.billing_name !== cu.name && <p className="text-ink-soft">Applicant: {cu.name}</p>}
            <p className="text-ink-soft">Customer ID: <span className="font-mono">{cu.code}</span>{cu.reference_no && <> · Ref: {cu.reference_no}</>}</p>
            {cu.gstin && <p className="text-ink-soft">GSTIN: <span className="font-mono">{cu.gstin}</span></p>}
            {cu.address && <p className="text-ink-soft">{cu.address}</p>}
            <p className="text-ink-soft">{[cu.mobile, cu.email].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Engagement</p>
            <p className="mt-1">{cu.visa} — {cu.country}</p>
            {cu.application_ref && <p className="text-ink-soft">Application ref: {cu.application_ref}</p>}
            <p className="text-ink-soft">Consultant: {cu.consultant}</p>
          </div>
        </section>

        <h2 className="mb-2 font-bold uppercase tracking-wide text-brand-700">1. Services &amp; fees</h2>
        <table className="w-full border-collapse">
          <thead><tr className="bg-brand-600 text-left text-white">
            <th className="px-2 py-1.5">Service</th><th className="px-2 py-1.5">SAC</th><th className="px-2 py-1.5 text-right">Qty</th><th className="px-2 py-1.5 text-right">Taxable</th><th className="px-2 py-1.5 text-right">GST</th><th className="px-2 py-1.5 text-right">Amount</th><th className="px-2 py-1.5">Timeline</th>
          </tr></thead>
          <tbody>{s.items.map((i, n) => (
            <tr key={n} className="border-b border-line align-top">
              <td className="px-2 py-1.5">{i.description}</td>
              <td className="px-2 py-1.5 font-mono text-xs">{i.sac_code ?? "—"}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{Number(i.quantity)}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{money(i.taxable_amount, cur)}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{money(i.tax_amount, cur)} <span className="text-[11px] text-muted">({Number(i.gst_rate)}%)</span></td>
              <td className="px-2 py-1.5 text-right font-semibold tabular-nums">{money(i.total, cur)}</td>
              <td className="px-2 py-1.5 text-xs">{i.sla_days !== null && i.sla_days !== undefined ? `${i.sla_days} days` : "—"}</td>
            </tr>
          ))}</tbody>
        </table>
        <div className="ml-auto mt-3 w-full max-w-xs space-y-1">
          <div className="flex justify-between"><span className="text-muted">Taxable value</span><span className="tabular-nums">{money(s.gst.taxable, cur)}</span></div>
          {s.gst.interState
            ? <div className="flex justify-between"><span className="text-muted">IGST</span><span className="tabular-nums">{money(s.gst.igst, cur)}</span></div>
            : <><div className="flex justify-between"><span className="text-muted">CGST</span><span className="tabular-nums">{money(s.gst.cgst, cur)}</span></div>
              <div className="flex justify-between"><span className="text-muted">SGST</span><span className="tabular-nums">{money(s.gst.sgst, cur)}</span></div></>}
          <div className="flex justify-between border-t border-line pt-1 text-base font-bold"><span>Total fee</span><span className="tabular-nums">{money(s.gst.total, cur)}</span></div>
        </div>
        <p className="mt-2"><span className="text-muted">In words:</span> <b>{amountInWords(Number(s.gst.total), cur)} only</b></p>

        <h2 className="mb-2 mt-6 font-bold uppercase tracking-wide text-brand-700">2. Payment plan</h2>
        {s.installments.length ? (
          <table className="w-full border-collapse">
            <thead><tr className="border-b-2 border-line text-left text-xs uppercase text-muted"><th className="py-1">#</th><th className="py-1">Installment</th><th className="py-1">Due date</th><th className="py-1 text-right">Amount</th></tr></thead>
            <tbody>{s.installments.map((i, n) => (
              <tr key={n} className="border-b border-line"><td className="py-1">{n + 1}</td><td className="py-1">{i.label}</td><td className="py-1">{i.due_date ? fmtDate(i.due_date) : "As agreed"}</td><td className="py-1 text-right tabular-nums">{money(i.amount, cur)}</td></tr>
            ))}</tbody>
          </table>
        ) : <p>The total fee is payable in full on signing this agreement.</p>}
        <p className="mt-2 text-xs text-muted">Payments can be made by UPI, bank transfer, card or through the secure online payment link shared by {company.name}. A receipt is issued for every payment.</p>

        <h2 className="mb-2 mt-6 font-bold uppercase tracking-wide text-brand-700">3. Service timeline (SLA)</h2>
        <p>{s.sla.days ? <>The services will be delivered within <b>{s.sla.days} days</b>{s.sla.due_date ? <> (target date <b>{fmtDate(s.sla.due_date)}</b>)</> : null}.</> : "Timelines per service are listed above."} {s.sla.note}</p>

        <h2 className="mb-2 mt-6 font-bold uppercase tracking-wide text-brand-700">4. Terms &amp; conditions</h2>
        <div className="whitespace-pre-line">{s.terms}</div>

        <footer className="mt-14 grid grid-cols-2 gap-10 text-xs">
          <div><div className="mb-1 h-14 border-b border-ink/40" />For {company.name}<br /><span className="text-muted">Authorised signatory</span></div>
          <div><div className="mb-1 h-14 border-b border-ink/40" />{cu.billing_name || cu.name}<br /><span className="text-muted">Client signature &amp; date{a.signed_at ? ` · signed ${fmtDate(a.signed_at)}${a.signed_by_name ? ` by ${a.signed_by_name}` : ""}` : ""}</span></div>
        </footer>
      </article>
    </>
  );
}
