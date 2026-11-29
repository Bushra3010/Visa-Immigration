import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHero } from "@/components/site/content-blocks";
import { CtaBand } from "@/components/site/cta-band";
import { Container, Section } from "@/components/ui/primitives";
import { PROCESS_STEPS } from "@/lib/content/home";

export const metadata: Metadata = {
  title: "Our Process — Assess, Consult, Apply, Track",
  description: "How NewVisa works: a free preliminary assessment, a consultation with transparent charges, secure document handling and online case tracking.",
  alternates: { canonical: "/process" },
};

const WE_DO = [
  "Explain the visa routes that suit your profile, based on current official requirements",
  "Give you a written quote with government fees and our service charges shown separately",
  "Prepare a document checklist and check your documents for completeness and consistency",
  "Help you fill in and review application forms before submission",
  "Book biometrics or appointments where the authority allows representatives to do so",
  "Keep you updated in your client portal and advise on next steps after the decision",
];

const WE_DONT = [
  "Make, influence or speed up any visa or immigration decision",
  "Guarantee approval, a processing time or a job, admission or sponsorship",
  "Create, alter or supply any document on your behalf",
  "Ask you to send passports or bank documents by ordinary email or chat",
  "Accept government fees in cash without a receipt",
];

export default function ProcessPage() {
  return (
    <>
      <PageHero
        eyebrow="Our process"
        title="Assess → Consult → Apply → Track"
        description="Four clear stages, with costs and responsibilities agreed in writing before any work starts."
        breadcrumbs={[{ href: "/", label: "Home" }, { label: "Our Process" }]}
      />
      <Section>
        <Container className="max-w-4xl">
          <ol className="space-y-6">
            {PROCESS_STEPS.map((s, i) => (
              <li key={s.key} id={s.key} className="scroll-mt-24 flex gap-5 rounded-xl border border-line bg-white p-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-600 text-lg font-bold text-white">{i + 1}</span>
                <div>
                  <h2 className="text-xl font-bold text-ink">{s.title}</h2>
                  <p className="mt-1 font-semibold text-ink">{s.summary}</p>
                  <p className="mt-2 leading-relaxed text-ink-soft">{s.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <section aria-labelledby="role" className="mt-14">
            <h2 id="role" className="text-2xl font-bold text-ink">Our role and scope</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">
              NewVisa Global Odyssey is a private consultancy. We are not a government body and are not part of any embassy, consulate or visa
              application centre. Applications are decided only by the relevant government authority. Some steps involve third parties —
              for example official visa application centres (such as VFS Global, BLS or TLScontact, depending on the country), language-test providers,
              translators, couriers or education institutions. Their fees and timelines are set by them and are explained to you in advance.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-line bg-white p-6">
                <h3 className="font-bold text-ink">What we do</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                  {WE_DO.map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-600" />{t}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-white p-6">
                <h3 className="font-bold text-ink">What we never do</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                  {WE_DONT.map((t) => <li key={t} className="flex gap-2"><XCircle className="mt-0.5 size-4 shrink-0 text-danger" />{t}</li>)}
                </ul>
              </div>
            </div>
            <p className="mt-6 text-sm text-ink-soft">
              Read our <Link href="/terms" className="font-semibold text-brand-700 underline">Terms &amp; Conditions</Link> and{" "}
              <Link href="/refund-policy" className="font-semibold text-brand-700 underline">Service, Refund &amp; Cancellation Policy</Link> for full details.
            </p>
          </section>
        </Container>
      </Section>
      <CtaBand title="Ready for step 1?" description="The online assessment is free and takes about five minutes." />
    </>
  );
}
