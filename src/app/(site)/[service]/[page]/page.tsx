import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPageView, landingMetadata } from "@/components/site/landing-page";
import { LANDING_PAGES, landingPage } from "@/lib/seo/landing-pages";

// Two-segment SEO landing pages: /australia/subclass-189, /tourist-visa/usa, ...
// Only the paths listed in src/lib/seo exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LANDING_PAGES.map((p) => p.path.split("/").slice(1))
    .filter((segments) => segments.length === 2)
    .map(([service, page]) => ({ service, page }));
}

export async function generateMetadata({ params }: PageProps<"/[service]/[page]">): Promise<Metadata> {
  const { service, page } = await params;
  const landing = landingPage(`/${service}/${page}`);
  return landing ? landingMetadata(landing) : {};
}

export default async function LandingRoute({ params }: PageProps<"/[service]/[page]">) {
  const { service, page } = await params;
  const landing = landingPage(`/${service}/${page}`);
  if (!landing) notFound();
  return <LandingPageView page={landing} />;
}
