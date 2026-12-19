import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { LandingLeadForm } from "@/components/forms/landing-lead-form";
import { ButtonLink } from "@/components/ui/button";
import { Container, Notice } from "@/components/ui/primitives";
import { getContent } from "@/lib/content/store";
import { PRIORITY_LABELS, isLinkable, isReviewed, landingPage, linkedPages } from "@/lib/seo/landing-pages";
import { PIPELINES } from "@/lib/seo/pipelines";
import type { LandingPage } from "@/lib/seo/types";
import { site } from "@/lib/site";
import { CheckList, ContentSection, FaqList, JsonLd, PageHero, faqJsonLd } from "./content-blocks";

export function landingMetadata(page: LandingPage): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: { title: page.title, description: page.description, url: page.path, type: "article" },
    // Not indexable until the copy has been verified against official sources (see isReviewed).
    ...(!isReviewed(page) && { robots: { index: false, follow: true } }),
  };
}

const slugId = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const reviewDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** SEO landing page: keyword-led copy, FAQs, official sources and a pipeline-specific enquiry form. */
export async function LandingPageView({ page }: { page: LandingPage }) {
  const { countryBySlug } = await getContent();
  const parent = page.parent ? landingPage(page.parent) : undefined;
  const country = page.destination ? countryBySlug.get(page.destination) : undefined;
  const pipeline = PIPELINES[page.pipeline];
  const links = linkedPages(page);

  const crumbs = [
    { href: "/", label: "Home" },
    ...(parent && isLinkable(parent) ? [{ href: parent.path, label: parent.label }] : country ? [{ href: `/countries/${country.slug}`, label: country.name }] : []),
    { label: page.label },
  ];
  const consultationHref = `/consultation${page.destination && country ? `?country=${page.destination}` : ""}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${site.url}${"href" in c && c.href ? c.href : page.path}` })),
        }}
      />
      <JsonLd data={faqJsonLd(page.faqs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: page.h1,
          description: page.description,
          serviceType: pipeline.label,
          url: `${site.url}${page.path}`,
          areaServed: { "@type": "Country", name: "India" },
          provider: { "@type": "ProfessionalService", name: site.name, url: site.url, telephone: site.contact.phone },
        }}
      />
      <PageHero eyebrow={PRIORITY_LABELS[page.priority]} title={page.h1} description={page.intro} breadcrumbs={crumbs}>
        <ButtonLink href="#enquire" variant="accent" size="lg">{pipeline.formTitle}</ButtonLink>
        <ButtonLink href={consultationHref} variant="secondary" size="lg">Book consultation</ButtonLink>
      </PageHero>
      <Container className="grid gap-10 py-8 lg:grid-cols-[1fr_400px]">
        <article>
          {!isReviewed(page) && process.env.NODE_ENV !== "production" && (
            <Notice tone="warning" className="mb-2">
              Draft: this page has not been checked against the official sources below, so it is hidden from search engines and from links on the live site. Set <code>lastReviewed</code> for it once verified.
            </Notice>
          )}
          <ContentSection id="who" title="Who this is for"><CheckList items={page.audience} /></ContentSection>
          {page.sections.map((s) => (
            <ContentSection key={s.heading} id={slugId(s.heading)} title={s.heading}>
              <div className="space-y-3">
                {s.body?.map((p) => <p key={p}>{p}</p>)}
                {s.bullets && <ul className="list-disc space-y-1.5 pl-5">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
              </div>
            </ContentSection>
          ))}
          <ContentSection id="how-we-help" title="How NewVisa helps"><CheckList items={page.help} /></ContentSection>
          {page.documents && page.documents.length > 0 && (
            <ContentSection id="documents" title="Documents usually needed">
              <CheckList items={page.documents} />
              <p className="mt-3 text-sm">This is a general checklist. Your counsellor will give you the exact list for your case. Documents are collected through your secure dashboard, never by email or this form.</p>
            </ContentSection>
          )}
          {links.length > 0 && (
            <ContentSection id="related" title={page.parent ? "Related services" : "Explore further"}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {links.map((l) => (
                  <li key={l.path}>
                    <Link href={l.path} className="flex h-full items-center justify-between gap-3 rounded-xl border border-line bg-white p-4 hover:border-brand-200 hover:shadow-md">
                      <span>
                        <span className="block font-semibold text-ink">{l.label}</span>
                        <span className="mt-0.5 line-clamp-2 block text-sm">{l.intro}</span>
                      </span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 text-brand-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </ContentSection>
          )}
          <ContentSection id="faqs" title="Frequently asked questions"><FaqList faqs={page.faqs} /></ContentSection>
          <ContentSection id="important" title="Important information">
            <Notice tone="warning">
              <ul className="list-disc space-y-1 pl-5">
                <li>{site.name} is a private visa and immigration consultancy. We are not a government body, embassy, official visa application centre or law firm.</li>
                <li>Visa and immigration decisions are made only by the relevant government authority and depend on your individual circumstances. We do not guarantee approval, invitations, nominations, appointments, jobs or processing times.</li>
                <li>Rules change. Always confirm current requirements against the official sources{page.sources.length > 0 ? " listed below" : ""} before you apply.</li>
              </ul>
            </Notice>
            {page.sources.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-ink">Official sources</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {page.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                        {s.label}<ExternalLink aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {page.lastReviewed && <p className="mt-3 text-sm">Last reviewed: <time dateTime={page.lastReviewed}>{reviewDate(page.lastReviewed)}</time></p>}
          </ContentSection>
        </article>
        <aside id="enquire" className="scroll-mt-24 space-y-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          <LandingLeadForm pagePath={page.path} pipeline={page.pipeline} hasDestination={!!page.destination} />
          <p className="text-center text-sm text-ink-soft">
            Prefer to talk? Call <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-brand-700">{site.contact.phone}</a>
          </p>
        </aside>
      </Container>
    </>
  );
}
