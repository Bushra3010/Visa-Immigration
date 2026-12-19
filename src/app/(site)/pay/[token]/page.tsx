import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Container, Notice } from "@/components/ui/primitives";
import { completeMockLinkPayment } from "@/lib/crm/actions/pay";
import { getCrmConfig } from "@/lib/crm/config";
import { fmtDate, money } from "@/lib/crm/format";
import { recordLinkPayment } from "@/lib/crm/payment-links";
import { mockPaymentsAllowed, verifyRazorpaySignature } from "@/lib/payments/payment-links";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Secure payment", robots: { index: false, follow: false } };

/**
 * Public page behind a CRM payment link. The 64-hex token is the only
 * credential; it shows the payee, amount and purpose, and sends the customer
 * to the gateway's hosted checkout (or simulates payment in test mode).
 */
export default async function PayPage({ params, searchParams }: PageProps<"/pay/[token]">) {
  const { token } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f]{64}$/.test(token)) notFound();
  const db = createAdminClient();
  const select = "id, code, amount, currency, purpose, status, gateway, gateway_ref, gateway_url, expires_at, paid_at, customer:crm_customers(full_name, code)";
  let { data: link } = await db.from("crm_payment_links").select(select).eq("token", token).maybeSingle();
  if (!link) notFound();

  // Razorpay redirects back here after payment with a signed status; record it
  // straight away (the webhook does the same and whichever is first wins).
  const q = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  if (link.status === "active" && link.gateway === "razorpay" && q("razorpay_payment_link_status") === "paid" && q("razorpay_payment_link_id") === link.gateway_ref) {
    const payload = `${q("razorpay_payment_link_id")}|${q("razorpay_payment_link_reference_id") ?? ""}|${q("razorpay_payment_link_status")}|${q("razorpay_payment_id")}`;
    if (q("razorpay_payment_id") && (await verifyRazorpaySignature(payload, q("razorpay_signature"), process.env.RAZORPAY_KEY_SECRET))) {
      await recordLinkPayment(link.id, { transactionRef: q("razorpay_payment_id")!, method: "razorpay" });
      ({ data: link } = await db.from("crm_payment_links").select(select).eq("token", token).maybeSingle());
      if (!link) notFound();
    }
  }

  const config = await getCrmConfig();
  const customer = link.customer as unknown as { full_name: string; code: string } | null;
  const expired = link.status === "active" && !!link.expires_at && new Date(link.expires_at) < new Date();
  const status = expired ? "expired" : link.status;

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{config.company.name}</p>
        <h1 className="mt-1 text-2xl font-bold">Secure payment</h1>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Paying for</dt><dd className="text-right font-medium">{link.purpose ?? "Visa consultancy services"}</dd></div>
          {customer && <div className="flex justify-between gap-4"><dt className="text-muted">Client</dt><dd className="text-right">{customer.full_name} <span className="font-mono text-xs text-muted">({customer.code})</span></dd></div>}
          <div className="flex justify-between gap-4"><dt className="text-muted">Reference</dt><dd className="font-mono">{link.code}</dd></div>
          <div className="flex justify-between gap-4 border-t border-line pt-3 text-base"><dt className="font-semibold">Amount</dt><dd className="text-xl font-bold tabular-nums">{money(link.amount, link.currency)}</dd></div>
        </dl>

        <div className="mt-6 space-y-3">
          {status === "paid" && (
            <Notice tone="success"><span className="flex items-center gap-2"><CheckCircle2 className="size-5" />Payment received{link.paid_at ? ` on ${fmtDate(link.paid_at)}` : ""}. Thank you! Your receipt will be shared by our team.</span></Notice>
          )}
          {status === "expired" && <Notice tone="warning">This payment link has expired. Please ask {config.company.name} for a new one.</Notice>}
          {status === "cancelled" && <Notice tone="warning">This payment link was cancelled. Please contact {config.company.name}.</Notice>}
          {status === "failed" && <Notice tone="danger">This payment link could not be set up. Please contact {config.company.name}.</Notice>}
          {sp.error === "disabled" && <Notice tone="danger">Test payments are disabled.</Notice>}

          {status === "active" && link.gateway_url && (
            <a href={link.gateway_url} className={buttonClass("accent", "lg", "w-full justify-center")}><ShieldCheck className="size-5" />Pay {money(link.amount, link.currency)} securely</a>
          )}
          {status === "active" && link.gateway === "mock" && mockPaymentsAllowed() && (
            <>
              <Notice tone="warning">Test mode: no real payment gateway is connected.</Notice>
              <form action={completeMockLinkPayment}>
                <input type="hidden" name="token" value={token} />
                <Button variant="accent" size="lg" className="w-full justify-center"><ShieldCheck className="size-5" />Simulate successful payment</Button>
              </form>
            </>
          )}
          {status === "active" && link.expires_at && <p className="text-center text-xs text-muted">Link valid until {fmtDate(link.expires_at)}</p>}
        </div>
        <p className="mt-8 text-center text-xs text-muted">Questions? {[config.company.phone, config.company.email].filter(Boolean).join(" · ")}</p>
      </div>
    </Container>
  );
}
