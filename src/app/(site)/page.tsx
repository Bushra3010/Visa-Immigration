import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, Award, BadgeCheck, Briefcase, Building2, CalendarCheck, ClipboardCheck, Clock, FileSearch, GraduationCap,
  HeartHandshake, House, LockKeyhole, Mail, MapPin, MessageCircle, Phone, Plane, Quote, Receipt, Scale, Send, UserRoundCheck,
  type LucideIcon,
} from "lucide-react";
import { CountryFlag } from "@/components/site/country-flag";
import { FaqList, JsonLd, faqJsonLd } from "@/components/site/content-blocks";
import { HOME_FAQS, PROCESS_STEPS } from "@/lib/content/home";
import { getContent } from "@/lib/content/store";
import { getTestimonials } from "@/lib/content/testimonials";
import { site, siteAddress, telHref, whatsappHref } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — Visa & Immigration Consultancy in Delhi` },
  description: site.description,
  alternates: { canonical: "/" },
};

const HERO_IMAGE = "/Images/Desktop%20View%20Hero%20Section%20Image.webp";

/** Study, Work, Visitor, Residency and Investment first (Change Brief §1), then the rest. */
const SERVICES: { title: string; text: string; href: string; icon: LucideIcon }[] = [
  { title: "Study visas", text: "Course and country shortlisting, admission paperwork and student visa files.", href: "/study-abroad", icon: GraduationCap },
  { title: "Work visas", text: "Skilled-worker, job-seeker and employer-sponsored work permit routes.", href: "/work-abroad", icon: Briefcase },
  { title: "Visitor visas", text: "Tourist, family-visit and short business trips, including Schengen.", href: "/visit-visa", icon: Plane },
  { title: "Permanent residency", text: "Points-based and skilled migration routes to long-term residence.", href: "/permanent-residency", icon: House },
  { title: "Business & investment", text: "Investor, entrepreneur and golden-visa programmes.", href: "/business-immigration", icon: Building2 },
  { title: "Family & dependants", text: "Spouse, partner, child and parent visas.", href: "/family-immigration", icon: HeartHandshake },
];

/** Verifiable statements only — no unsubstantiated numbers (Change Brief §6). */
const TRUST_POINTS = [
  { icon: BadgeCheck, text: "Registered MSME (Udyam)" },
  { icon: MapPin, text: "Office in Rohini, New Delhi" },
  { icon: Award, text: "Guiding clients since 2014" },
  { icon: ClipboardCheck, text: "Free preliminary assessment" },
];

const WHY: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Scale, title: "Honest, realistic advice", text: "We explain the routes that genuinely fit your profile — and tell you plainly when one doesn't. No outcome is ever promised." },
  { icon: Receipt, title: "Transparent charges", text: "Government fees and our professional service charges are always shown separately and confirmed in writing before you start." },
  { icon: UserRoundCheck, title: "One dedicated counsellor", text: "A named counsellor who knows your case handles your file from first consultation to decision." },
  { icon: LockKeyhole, title: "Secure document handling", text: "Documents go into a private, access-controlled client portal — never through ordinary email." },
];

/** Corporate & B2B trust block (developer brief §3); details on /corporate-mobility. */
const CORPORATE: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Receipt, title: "GST-compliant invoicing", text: `SAC-coded tax invoices (GSTIN ${site.business.gstin}) for corporate travel, MICE and employee relocation.` },
  { icon: Clock, title: "SLA-driven dedicated desk", text: "One point of contact for HR and procurement teams managing bulk business visas and executive assignments." },
  { icon: LockKeyhole, title: "NDA & secure portal", text: "Non-disclosure commitments and private, access-controlled uploads for employee passports and company financials." },
  { icon: Scale, title: "Regulated partner network", text: "Co-counsel workflow with licensed practitioners across Canada, Australia, UK, Schengen, UAE and the USA." },
];

const shell = "mx-auto w-full max-w-[1240px] px-4 sm:px-6";
const eyebrow = "text-[13px] font-bold uppercase tracking-[0.14em] text-accent-500";
const h2 = "mt-2 text-[28px] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[34px]";

function SectionHeader({ id, kicker, title, text, action }: { id: string; kicker: string; title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className={eyebrow}>{kicker}</p>
        <h2 id={id} className={h2}>{title}</h2>
        {text && <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{text}</p>}
      </div>
      {action && (
        <Link href={action.href} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-brand-700 hover:underline">
          {action.label} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [{ countries, countryBySlug }, testimonials] = await Promise.all([getContent(), getTestimonials()]);

  return (
    <div className="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: site.name,
          url: site.url,
          telephone: site.contact.phone,
          email: site.contact.email,
          description: site.description,
          address: {
            "@type": "PostalAddress",
            streetAddress: site.contact.address.lines.join(", "),
            addressLocality: site.contact.address.city,
            postalCode: site.contact.address.postalCode,
            addressRegion: site.contact.address.state,
            addressCountry: "IN",
          },
          areaServed: "IN",
          sameAs: [site.social.linkedin, site.social.instagram],
        }}
      />
      <JsonLd data={faqJsonLd(HOME_FAQS)} />

      {/* Hero: headline, one-line scope, two actions — nothing else competing (Change Brief §1). */}
      <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-brand-900">
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative background photo */}
        <img src={HERO_IMAGE} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover object-[center_40%] opacity-60" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-900 via-brand-900/85 to-brand-900/30" />
        <div className={`${shell} pb-14 pt-12 sm:pb-20 sm:pt-20`}>
          <div className="max-w-[640px] text-white">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold-300">Visa &amp; Immigration Consultancy · New Delhi</p>
            <h1 id="hero-heading" className="mt-4 text-[38px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[54px]">
              Your Global Journey.<br />
              <span className="text-gold-300">Strategically Guided.</span>
            </h1>
            <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed text-white/90 sm:text-[19px]">
              Expert assistance with Study, Work, Visitor, Residency and Investment visas — from your first eligibility check to your final application.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/eligibility" className="inline-flex h-[52px] items-center justify-center gap-2.5 rounded-lg bg-gold-400 px-6 text-[16px] font-bold text-ink shadow-sm hover:bg-gold-300">
                <ClipboardCheck className="size-5" strokeWidth={2} /> Check My Eligibility
              </Link>
              <Link href="/consultation" className="inline-flex h-[52px] items-center justify-center gap-2.5 rounded-lg border border-white/60 px-6 text-[16px] font-bold text-white hover:bg-white/10">
                <CalendarCheck className="size-5" strokeWidth={2} /> Book a Consultation
              </Link>
            </div>
            <ul className="mt-9 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px] text-white/90 sm:flex sm:flex-wrap">
              {TRUST_POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2"><Icon className="size-4 shrink-0 text-gold-300" strokeWidth={2} />{text}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Services */}
      <section aria-labelledby="services-heading" className="py-16 sm:py-20">
        <div className={shell}>
          <SectionHeader id="services-heading" kicker="Visa services" title="Guidance for every kind of move" action={{ href: "/visa", label: "All visa services" }} />
          <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(({ title, text, href, icon: Icon }) => (
              <li key={title}>
                <Link href={href} className="group flex h-full gap-4 rounded-xl border border-line bg-white p-5 transition-shadow hover:border-brand-200 hover:shadow-md">
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><Icon className="size-6" strokeWidth={1.6} /></span>
                  <span>
                    <span className="flex items-center gap-1.5 text-[17px] font-bold text-ink group-hover:text-brand-700">{title} <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" /></span>
                    <span className="mt-1 block text-[14.5px] leading-relaxed text-ink-soft">{text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Destinations */}
      <section aria-labelledby="destinations-heading" className="bg-sage-50 py-16 sm:py-20">
        <div className={shell}>
          <SectionHeader id="destinations-heading" kicker="Destinations" title="Where we can help you go" text="Country guides covering visa categories, eligibility, documents, fees and indicative timelines." action={{ href: "/countries", label: "All destinations" }} />
          <ul className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {countries.map((c) => (
              <li key={c.slug}>
                <Link href={`/countries/${c.slug}`} className="group flex h-full items-center gap-3 rounded-xl border border-line bg-white p-4 hover:border-brand-200 hover:shadow-md">
                  <span className="h-8 w-11 shrink-0 overflow-hidden rounded ring-1 ring-line"><CountryFlag isoCode={c.isoCode} name={c.name} className="size-full" /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15.5px] font-bold text-ink group-hover:text-brand-700">{c.name}</span>
                    <span className="block truncate text-[13px] text-ink-soft">{c.region}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why NewVisa */}
      <section aria-labelledby="why-heading" className="py-16 sm:py-20">
        <div className={shell}>
          <SectionHeader id="why-heading" kicker="Why NewVisa" title="A consultancy you can check, not just trust" />
          <ul className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, text }) => (
              <li key={title} className="border-t-2 border-gold-400 pt-5">
                <Icon className="size-7 text-brand-600" strokeWidth={1.6} />
                <h3 className="mt-3 text-[17px] font-bold text-ink">{title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-ink-soft">
            {site.business.tradeName} · GSTIN {site.business.gstin} · Udyam {site.business.udyam}.{" "}
            <Link href="/about" className="font-semibold text-brand-700 hover:underline">More about us</Link>
          </p>
        </div>
      </section>

      {/* Corporate & B2B */}
      <section aria-labelledby="corporate-heading" className="border-t border-line bg-sage-50 py-16 sm:py-20">
        <div className={shell}>
          <SectionHeader id="corporate-heading" kicker="For employers" title="Corporate & B2B mobility" text="Visa and relocation support for HR, procurement and partner teams." action={{ href: "/corporate-mobility", label: "Corporate enquiry" }} />
          <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORPORATE.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-xl border border-line bg-white p-5">
                <Icon className="size-7 text-brand-600" strokeWidth={1.6} />
                <h3 className="mt-3 text-[17px] font-bold text-ink">{title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section aria-labelledby="process-heading" className="bg-brand-900 py-16 text-white sm:py-20">
        <div className={shell}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold-300">Our process</p>
              <h2 id="process-heading" className="mt-2 text-[28px] font-bold leading-tight sm:text-[34px]">Assess → Consult → Apply → Track</h2>
            </div>
            <Link href="/process" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-gold-300 hover:underline">How it works in detail <ArrowRight className="size-4" /></Link>
          </div>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((s, i) => (
              <li key={s.key} className="relative">
                <span className="grid size-11 place-items-center rounded-full bg-gold-400 text-[17px] font-bold text-ink">{i + 1}</span>
                <h3 className="mt-4 text-[20px] font-bold">{s.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/85">{s.summary}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <Link href="/eligibility" className="inline-flex h-12 items-center gap-2 rounded-lg bg-gold-400 px-6 font-bold text-ink hover:bg-gold-300">
              Start with step 1 — Check My Eligibility <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials: rendered only when genuine, consented testimonials exist. */}
      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials-heading" className="py-16 sm:py-20">
          <div className={shell}>
            <SectionHeader id="testimonials-heading" kicker="Client stories" title="In our clients' words" text="Shared with each client's permission. Individual results depend on each case and the authority's decision." />
            <ul className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <li key={t.id} className="flex flex-col rounded-xl border border-line bg-white p-6">
                  <Quote className="size-7 text-gold-400" />
                  <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-ink">{t.quote}</blockquote>
                  <p className="mt-4 text-sm font-bold text-ink">{t.authorName}</p>
                  {t.countrySlug && <p className="text-sm text-ink-soft">{countryBySlug.get(t.countrySlug)?.name ?? t.countrySlug}{t.visaType ? ` · ${t.visaType}` : ""}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQs */}
      <section aria-labelledby="faq-heading" className={testimonials.length ? "bg-sage-50 py-16 sm:py-20" : "py-16 sm:py-20"}>
        <div className={`${shell} grid gap-10 lg:grid-cols-[1fr_1.4fr]`}>
          <div>
            <p className={eyebrow}>FAQs</p>
            <h2 id="faq-heading" className={h2}>Questions people ask us first</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">Can&apos;t find your answer? <Link href="/faqs" className="font-semibold text-brand-700 hover:underline">See all FAQs</Link> or ask a counsellor.</p>
          </div>
          <FaqList faqs={HOME_FAQS} />
        </div>
      </section>

      {/* Contact */}
      <section aria-labelledby="contact-heading" className="border-t border-line bg-white py-16 sm:py-20">
        <div className={`${shell} grid gap-10 lg:grid-cols-[1.2fr_1fr]`}>
          <div>
            <p className={eyebrow}>Contact</p>
            <h2 id="contact-heading" className={h2}>Talk to a counsellor</h2>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-soft">
              Call, WhatsApp or visit our Rohini office. For a detailed answer about your own case, book a consultation.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/consultation" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 font-bold text-white hover:bg-brand-700"><CalendarCheck className="size-5" /> Book a Consultation</Link>
              <Link href="/contact" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 font-bold text-ink ring-1 ring-line hover:bg-canvas"><Send className="size-5" /> Send an enquiry</Link>
            </div>
          </div>
          <ul className="grid gap-4 text-[15px]">
            <li className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-brand-600" /><span><span className="block font-bold text-ink">Phone</span><a href={telHref} data-track-location="home_contact" className="text-brand-700 hover:underline">{site.contact.phone}</a></span></li>
            <li className="flex gap-3"><MessageCircle className="mt-0.5 size-5 shrink-0 text-brand-600" /><span><span className="block font-bold text-ink">WhatsApp</span><a href={whatsappHref()} target="_blank" rel="noopener noreferrer" data-track-location="home_contact" className="text-brand-700 hover:underline">Chat with us on WhatsApp</a></span></li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-brand-600" /><span><span className="block font-bold text-ink">Email</span><a href={`mailto:${site.contact.email}`} className="text-brand-700 hover:underline">{site.contact.email}</a></span></li>
            <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-brand-600" /><span><span className="block font-bold text-ink">Office</span>{siteAddress}<br /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${siteAddress}, ${site.contact.address.country}`)}`} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">Get directions</a></span></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-brand-600" /><span><span className="block font-bold text-ink">Hours</span>{site.contact.hours}</span></li>
            <li className="flex gap-3"><FileSearch className="mt-0.5 size-5 shrink-0 text-brand-600" /><span className="text-ink-soft">Visa decisions are made solely by the relevant government authorities. NewVisa cannot guarantee any outcome or timeline.</span></li>
          </ul>
        </div>
      </section>
    </div>
  );
}
