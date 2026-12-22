import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/site/content-blocks";
import { Container, Section } from "@/components/ui/primitives";
import { getContent } from "@/lib/content/store";
import { site, siteAddress, telHref, whatsappHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Call, WhatsApp, email or visit ${site.name} in Rohini, New Delhi, or send an enquiry to our visa and immigration team.`,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { countryOptions } = await getContent();
  return (
    <>
      <PageHero eyebrow="Contact" title="Contact Us" description="Send an enquiry and our team will reply within one working day — or call, WhatsApp or visit us." />
      <Section>
        <Container className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <EnquiryForm countryOptions={countryOptions} />
          <aside className="rounded-xl border border-line bg-white p-6 text-sm">
            <p className="font-semibold text-ink">Reach us directly</p>
            <p className="mt-3 text-ink-soft">Email<br /><a className="text-brand-600" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></p>
            <p className="mt-3 text-ink-soft">Corporate &amp; partners<br /><a className="text-brand-600" href={`mailto:${site.contact.corporateEmail}`}>{site.contact.corporateEmail}</a></p>
            <p className="mt-3 text-ink-soft">Phone<br /><a className="text-brand-600" href={telHref} data-track-location="contact_page">{site.contact.phone}</a></p>
            <p className="mt-3 text-ink-soft">WhatsApp<br /><a className="text-brand-600" href={whatsappHref()} target="_blank" rel="noopener noreferrer" data-track-location="contact_page">Chat with us</a></p>
            <p className="mt-3 text-ink-soft">Office<br /><span className="text-ink">{siteAddress}</span></p>
            <p className="mt-3 text-ink-soft">Hours<br /><span className="text-ink">{site.contact.hours}</span></p>
            <p className="mt-5 rounded-lg bg-gold-100 p-3 text-xs text-ink">Please don&apos;t send passport, bank or other sensitive documents by email or through this form. Clients upload them securely in the client portal.</p>
            <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
              {site.business.tradeName} · Proprietor {site.business.proprietor}<br />
              GSTIN {site.business.gstin}<br />
              Udyam {site.business.udyam}
            </p>
            <p className="mt-3 text-xs text-muted">Complaints: see our <Link href="/grievance" className="text-brand-700 underline">grievance procedure</Link>.</p>
          </aside>
        </Container>
      </Section>
    </>
  );
}
