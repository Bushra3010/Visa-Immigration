import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/content-blocks";
import { CtaBand } from "@/components/site/cta-band";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Container, Section } from "@/components/ui/primitives";
import { SERVICE_NAV, type VisaCategory } from "@/lib/content/categories";
import { getContent } from "@/lib/content/store";
import { LandingPageView, landingMetadata } from "@/components/site/landing-page";
import { LANDING_PAGES, landingPage } from "@/lib/seo/landing-pages";

// Top-level service landing pages: /work-abroad, /study-abroad, ... (PRD §5.1)
// plus the single-segment SEO landing pages (/canada-pr, /tourist-visa, /study-visa, ...).
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...SERVICE_NAV.map((s) => ({ service: s.href.slice(1) })),
    ...LANDING_PAGES.filter((p) => p.path.lastIndexOf("/") === 0).map((p) => ({ service: p.path.slice(1) })),
  ];
}

const findService = (slug: string) => SERVICE_NAV.find((s) => s.href === `/${slug}`);

export async function generateMetadata({ params }: PageProps<"/[service]">): Promise<Metadata> {
  const { service } = await params;
  const landing = landingPage(`/${service}`);
  if (landing) return landingMetadata(landing);
  const nav = findService(service);
  if (!nav) return {};
  const { categoryBySlug } = await getContent();
  const cats = nav.categories.map((c) => categoryBySlug.get(c)).filter((c): c is VisaCategory => !!c);
  return { title: nav.label, description: cats.map((c) => c.description).join(" "), alternates: { canonical: nav.href } };
}

export default async function ServiceLandingPage({ params }: PageProps<"/[service]">) {
  const { service } = await params;
  const landing = landingPage(`/${service}`);
  if (landing) return <LandingPageView page={landing} />;
  const nav = findService(service);
  if (!nav) notFound();
  const { categoryBySlug, countryBySlug, servicesForCategories } = await getContent();
  const categories = nav.categories.map((c) => categoryBySlug.get(c)).filter((c): c is VisaCategory => !!c);
  const services = servicesForCategories(nav.categories);

  return (
    <>
      <PageHero eyebrow="Visa services" title={nav.label} description={categories.map((c) => c.description).join(" ")}>
        <ButtonLink href={`/eligibility?visa=${nav.categories[0]}`} variant="accent" size="lg">Get free assessment</ButtonLink>
        <ButtonLink href={`/consultation?visa=${nav.categories[0]}`} variant="secondary" size="lg">Talk to counsellor</ButtonLink>
      </PageHero>
      <Section>
        <Container>
          <h2 className="text-xl font-semibold">Available programs</h2>
          {services.length === 0 ? (
            <p className="mt-4 text-ink-soft">Our counsellors can advise on {nav.label.toLowerCase()} options for your destination — <Link href="/consultation" className="text-brand-600 underline">book a consultation</Link>.</p>
          ) : (
            <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/visa/${s.slug}`} className="block h-full rounded-xl border border-line bg-white p-5 hover:border-brand-200 hover:shadow-md">
                    <Badge tone="brand">{countryBySlug.get(s.countrySlug)?.name}</Badge>
                    <p className="mt-3 text-lg font-semibold">{s.title}</p>
                    <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{s.overview}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
