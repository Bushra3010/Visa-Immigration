import type { Metadata } from "next";
import { EligibilityForm } from "@/components/forms/eligibility-form";
import { PageHero } from "@/components/site/content-blocks";
import { Container, Section } from "@/components/ui/primitives";
import { getContent } from "@/lib/content/store";
import { OBJECTIVE_TO_CATEGORY } from "@/lib/leads/schemas";

export const metadata: Metadata = {
  title: "Free Eligibility Assessment",
  description: "Free, guided eligibility assessment for study, work, visitor, residency and investment visas. A counsellor reviews every submission and gives preliminary guidance.",
  alternates: { canonical: "/eligibility" },
};

export default async function EligibilityPage({ searchParams }: PageProps<"/eligibility">) {
  const [{ country, visa }, { countryBySlug, countryOptions }] = await Promise.all([searchParams, getContent()]);
  const defaultCountry = typeof country === "string" && countryBySlug.has(country) ? country : undefined;
  const defaultObjective =
    typeof visa === "string" ? Object.entries(OBJECTIVE_TO_CATEGORY).find(([, cat]) => cat === visa)?.[0] : undefined;

  return (
    <>
      <PageHero eyebrow="Free assessment" title="Eligibility Assessment" description="Takes about 5 minutes. A counsellor reviews every assessment personally. Results are preliminary guidance, not a visa decision." />
      <Section>
        <Container>
          <EligibilityForm countryOptions={countryOptions} defaultCountry={defaultCountry} defaultObjective={defaultObjective} />
        </Container>
      </Section>
    </>
  );
}
