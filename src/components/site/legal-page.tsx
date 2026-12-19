import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "@/components/site/content-blocks";
import { Container, Section } from "@/components/ui/primitives";

export const LEGAL_UPDATED = "30 November 2026";

/** Shared layout for policy pages: readable measure, on-page contents, related policies. */
export function LegalPage({ title, description, sections, children }: {
  title: string; description: string; sections: { id: string; title: string; body: ReactNode }[]; children?: ReactNode;
}) {
  return (
    <>
      <PageHero eyebrow="Policies" title={title} description={description} breadcrumbs={[{ href: "/", label: "Home" }, { label: title }]} />
      <Section>
        <Container className="grid gap-10 lg:grid-cols-[220px_1fr]">
          <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">On this page</p>
            <ol className="mt-3 space-y-2 text-sm">
              {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="text-ink-soft hover:text-brand-700">{s.title}</a></li>)}
            </ol>
          </nav>
          <article className="max-w-3xl text-[15.5px] leading-relaxed text-ink-soft [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2 [&_li]:mt-1.5 [&_p+p]:mt-3 [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
            <p className="text-sm text-muted">Last updated: {LEGAL_UPDATED}</p>
            {children}
            {sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 border-b border-line py-7 last:border-0">
                <h2 id={`${s.id}-h`} className="mb-3 text-xl font-bold text-ink">{s.title}</h2>
                {s.body}
              </section>
            ))}
            <p className="mt-8 text-sm">
              Related: <Link href="/terms">Terms &amp; Conditions</Link> · <Link href="/privacy">Privacy Policy</Link> ·{" "}
              <Link href="/refund-policy">Service, Refund &amp; Cancellation Policy</Link> · <Link href="/grievance">Grievance Redressal</Link>
            </p>
          </article>
        </Container>
      </Section>
    </>
  );
}
