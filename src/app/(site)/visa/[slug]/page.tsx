import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckList, ContentSection, FaqList, JsonLd, PageHero, TableOfContents, faqJsonLd } from "@/components/site/content-blocks";
import { CtaBand } from "@/components/site/cta-band";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/primitives";
import { Container } from "@/components/ui/primitives";
import { OFFICIAL_SOURCES, PROCESSING_NOTE } from "@/lib/content/official-sources";
import { getContent } from "@/lib/content/store";
import { site } from "@/lib/site";

// Visa pages added in the CMS after the build render on first visit.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getContent()).services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/visa/[slug]">): Promise<Metadata> {
  const service = (await getContent()).serviceBySlug.get((await params).slug);
  if (!service) return {};
  return {
    title: service.seo?.title ?? `${service.title} — Eligibility, Documents & Process`,
    description: service.seo?.description ?? service.overview,
    alternates: { canonical: `/visa/${service.slug}` },
    openGraph: { title: service.seo?.title ?? service.title, description: service.seo?.description ?? service.overview },
  };
}

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "eligibility", label: "Eligibility" },
  { id: "who", label: "Who can apply" },
  { id: "requirements", label: "Requirements" },
  { id: "documents", label: "Required documents" },
  { id: "process", label: "Application process" },
  { id: "fees", label: "Fees & charges" },
  { id: "processing", label: "Processing times" },
  { id: "notes", label: "Important notes" },
  { id: "faqs", label: "FAQs" },
  { id: "official", label: "Official sources" },
];

export default async function VisaServicePage({ params }: PageProps<"/visa/[slug]">) {
  const { serviceBySlug, countryBySlug, categoryBySlug } = await getContent();
  const service = serviceBySlug.get((await params).slug);
  if (!service) notFound();
  const country = countryBySlug.get(service.countrySlug);
  const category = categoryBySlug.get(service.categorySlug);
  const query = `country=${service.countrySlug}&visa=${service.categorySlug}`;

  const requirementRows = [
    ["Age", service.requirements.age],
    ["Education", service.requirements.education],
    ["Work experience", service.requirements.workExperience],
    ["Language", service.requirements.language],
    ["Financial", service.requirements.financial],
  ];

  return (
    <>
      <JsonLd data={faqJsonLd(service.faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.overview,
          serviceType: category?.name,
          areaServed: country?.name,
          provider: { "@type": "Organization", name: site.name, url: site.url },
        }}
      />
      <PageHero
        eyebrow={`${country?.name} · ${category?.name}`}
        title={service.title}
        description={service.overview}
        image={service.image}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/visa", label: "Visa services" },
          ...(country ? [{ href: `/countries/${country.slug}`, label: country.name }] : []),
          { label: service.title },
        ]}
      >
        <ButtonLink href={`/eligibility?${query}`} variant="accent" size="lg">Check My Eligibility</ButtonLink>
        <ButtonLink href={`/consultation?${query}`} variant="secondary" size="lg">Book a Consultation</ButtonLink>
      </PageHero>
      <Container className="grid gap-10 py-8 lg:grid-cols-[1fr_280px]">
        <article>
          <ContentSection id="overview" title="Overview"><p>{service.overview}</p></ContentSection>
          <ContentSection id="eligibility" title="Eligibility"><CheckList items={service.eligibility} /></ContentSection>
          <ContentSection id="who" title="Who can apply"><CheckList items={service.whoCanApply} /></ContentSection>
          <ContentSection id="requirements" title="Requirements">
            <dl className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
              {requirementRows.map(([label, value]) => (
                <div key={label} className="grid gap-1 p-4 sm:grid-cols-[180px_1fr]">
                  <dt className="font-medium text-ink">{label}</dt>
                  <dd className="text-sm">{value}</dd>
                </div>
              ))}
            </dl>
          </ContentSection>
          <ContentSection id="documents" title="Required documents"><CheckList items={service.documents} /></ContentSection>
          <ContentSection id="process" title="Application process">
            <ol className="space-y-4">
              {service.process.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">{i + 1}</span>
                  <div>
                    <p className="font-medium text-ink">{step.title}</p>
                    <p className="text-sm">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </ContentSection>
          <ContentSection id="fees" title="Fees & charges">
            <ul className="space-y-3">
              <li><strong className="text-ink">Government charges</strong> — visa, application, biometrics and visa-centre fees are set by the authorities, change from time to time and are paid to them. Check the official fee page below for current amounts.</li>
              <li><strong className="text-ink">NewVisa professional charges</strong> — quoted in writing for your case, separately from government charges and with GST shown, before any work starts. See our <Link href="/refund-policy" className="font-medium text-brand-700 underline">refund &amp; cancellation policy</Link>.</li>
            </ul>
          </ContentSection>
          <ContentSection id="processing" title="Indicative processing times">
            <p>{service.processing}</p>
            <p role="note" className="mt-3 rounded-lg border border-gold-300 bg-gold-100 px-4 py-3 text-sm text-ink">{PROCESSING_NOTE}</p>
          </ContentSection>
          <ContentSection id="notes" title="Important notes">
            <Notice tone="warning"><ul className="list-disc space-y-1 pl-5">{service.notes.map((n) => <li key={n}>{n}</li>)}</ul></Notice>
          </ContentSection>
          <ContentSection id="faqs" title="Frequently asked questions"><FaqList faqs={service.faqs} /></ContentSection>
          <ContentSection id="official" title="Official sources">
            {country && OFFICIAL_SOURCES[country.slug]?.length ? (
              <ul className="space-y-2">
                {OFFICIAL_SOURCES[country.slug].map((o) => (
                  <li key={o.href}><a href={o.href} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline">{o.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
                ))}
              </ul>
            ) : (
              <p>Your counsellor will share the relevant official government links during your consultation.</p>
            )}
          </ContentSection>
        </article>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <TableOfContents items={SECTIONS} />
          <div className="rounded-xl bg-brand-50 p-4">
            <p className="font-semibold text-ink">Check if you qualify</p>
            <p className="mt-1 text-sm text-ink-soft">Free assessment, reviewed by a counsellor.</p>
            <ButtonLink href={`/eligibility?${query}`} variant="primary" size="sm" className="mt-3 w-full">Check My Eligibility</ButtonLink>
            <ButtonLink href={`/consultation?${query}`} variant="secondary" size="sm" className="mt-2 w-full">Book a Consultation</ButtonLink>
          </div>
          {country && <Link href={`/countries/${country.slug}`} className="block text-sm text-brand-600 hover:underline">← All {country.name} options</Link>}
        </aside>
      </Container>
      <CtaBand />
    </>
  );
}
