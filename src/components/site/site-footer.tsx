import Link from "next/link";
import { SERVICE_NAV } from "@/lib/content/categories";
import { getContent } from "@/lib/content/store";
import { TRAVEL_ENABLED } from "@/lib/features";
import { landingHubLinks } from "@/lib/seo/landing-pages";
import { site, siteAddress, telHref, whatsappHref } from "@/lib/site";
import { JsonLd } from "./content-blocks";
import { Container } from "@/components/ui/primitives";
import { Logo } from "./logo";

export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Service, Refund & Cancellation" },
  { href: "/grievance", label: "Grievance Redressal" },
];

const DISCLAIMER =
  "NewVisa is a private visa and immigration consultancy. We are not a government agency. Visa and immigration decisions are made solely by the relevant government authorities, and no outcome or processing time is guaranteed.";

/** Same service as a landing hub (/study-visa, /tourist-visa), so the footer lists only the hub. */
const COVERED_BY_HUB = ["/study-abroad", "/visit-visa"];

export async function SiteFooter() {
  const { countries } = await getContent();
  const columns = [
    { title: "Destinations", links: [...countries.map((c) => ({ href: `/countries/${c.slug}`, label: c.name })), { href: "/countries", label: "All destinations" }] },
    { title: "Visa services", links: [...landingHubLinks(), { href: "/corporate-mobility", label: "Corporate & B2B Mobility" }, ...SERVICE_NAV.filter((s) => !COVERED_BY_HUB.includes(s.href)).map((s) => ({ href: s.href, label: s.label })), { href: "/visa", label: "All services" }] },
    ...(TRAVEL_ENABLED ? [{ title: "Travel", links: [{ href: "/flights", label: "Flights" }, { href: "/hotels", label: "Hotels" }, { href: "/flight-hotel", label: "Flight + Hotel" }] }] : []),
    {
      title: "Company",
      links: [
        { href: "/about", label: "About Us" },
        { href: "/process", label: "Our Process" },
        { href: "/eligibility", label: "Eligibility Assessment" },
        { href: "/consultation", label: "Book a Consultation" },
        { href: "/faqs", label: "FAQs" },
        { href: "/contact", label: "Contact Us" },
        { href: "/login", label: "Client Login" },
      ],
    },
  ];
  return (
    <footer className="mt-auto bg-brand-900 text-brand-100">
      {/* Business details for search engines (local-intent queries: Delhi, Rohini). */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": `${site.url}/#organization`,
          name: site.name,
          legalName: site.business.tradeName,
          url: site.url,
          logo: `${site.url}/icon.png`,
          description: site.description,
          telephone: site.contact.phone,
          email: site.contact.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: site.contact.address.lines.join(", "),
            addressLocality: site.contact.address.city,
            addressRegion: site.contact.address.state,
            postalCode: site.contact.address.postalCode,
            addressCountry: "IN",
          },
          areaServed: { "@type": "Country", name: "India" },
          sameAs: Object.values(site.social),
        }}
      />
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo tile height={56} className="w-fit" />
          <p className="mt-3 text-sm text-brand-100">{site.description}</p>
          <address className="mt-4 space-y-1 text-sm not-italic">
            <p>{siteAddress}</p>
            <p><a href={telHref} className="hover:text-white">{site.contact.phone}</a> · <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp</a></p>
            <p><a href={`mailto:${site.contact.email}`} className="hover:text-white">{site.contact.email}</a></p>
            <p>Corporate &amp; partners: <a href={`mailto:${site.contact.corporateEmail}`} className="hover:text-white">{site.contact.corporateEmail}</a></p>
            <p className="text-brand-200">{site.contact.hours}</p>
          </address>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold text-white">{col.title}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {col.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="inline-block py-1 text-brand-100 hover:text-white">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-brand-700">
        {/* md:pb-24 keeps the floating WhatsApp button off the legal text. */}
        <Container className="space-y-3 py-6 text-xs text-brand-200 md:pb-24">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
            {LEGAL_LINKS.map((l) => <Link key={l.href} href={l.href} className="text-brand-100 hover:text-white">{l.label}</Link>)}
          </nav>
          <p className="max-w-4xl">{DISCLAIMER}</p>
          <p className="max-w-4xl"><strong className="text-brand-100">Scope of Services &amp; Legal Representation:</strong> {site.legalScope}</p>
          <p>
            © {new Date().getFullYear()} {site.business.tradeName} (Proprietor: {site.business.proprietor}) · GSTIN {site.business.gstin} · Udyam {site.business.udyam}
          </p>
        </Container>
      </div>
    </footer>
  );
}
