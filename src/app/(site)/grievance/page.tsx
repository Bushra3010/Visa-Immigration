import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { site, siteAddress, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Grievance Redressal",
  description: `How to raise a complaint or data-protection request with ${site.name}, who handles it and how quickly we respond.`,
  alternates: { canonical: "/grievance" },
};

export default function GrievancePage() {
  return (
    <LegalPage
      title="Grievance Redressal"
      description="How to raise a complaint, who handles it and how quickly we respond."
      sections={[
        {
          id: "officer",
          title: "1. Grievance Officer",
          body: (
            <address className="not-italic">
              <strong>{site.business.proprietor}</strong>, Proprietor — Grievance Officer<br />
              {site.business.tradeName}, {siteAddress}, {site.contact.address.country}<br />
              Email: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> (subject: &quot;Grievance&quot;)<br />
              Phone: <a href={telHref}>{site.contact.phone}</a> · {site.contact.hours}
            </address>
          ),
        },
        {
          id: "how",
          title: "2. How to raise a complaint",
          body: (
            <ul>
              <li>Write to the Grievance Officer by email, by post or in person at our office.</li>
              <li>Include your name, mobile number, your lead, consultation or client reference if you have one, and what went wrong.</li>
              <li>Do not attach passports or bank documents to your email — we will ask for anything we need through a secure channel.</li>
            </ul>
          ),
        },
        {
          id: "timeline",
          title: "3. What happens next",
          body: (
            <ul>
              <li>We acknowledge your complaint within <strong>48 hours</strong> and give you a complaint reference.</li>
              <li>We investigate and send you a written resolution within <strong>30 days</strong> of receiving it, and keep you updated if it is complex.</li>
              <li>Requests about your personal data (access, correction, deletion, withdrawal of consent) follow the same timelines.</li>
            </ul>
          ),
        },
        {
          id: "escalate",
          title: "4. If you are not satisfied",
          body: (
            <ul>
              <li>Consumer complaints: National Consumer Helpline — call 1915 or visit <a href="https://consumerhelpline.gov.in" target="_blank" rel="noopener noreferrer">consumerhelpline.gov.in</a>, or approach the appropriate Consumer Commission.</li>
              <li>Personal data complaints: the Data Protection Board of India, once you have used our procedure.</li>
            </ul>
          ),
        },
        {
          id: "related",
          title: "5. Related policies",
          body: <p>See our <Link href="/terms">Terms &amp; Conditions</Link>, <Link href="/privacy">Privacy Policy</Link> and <Link href="/refund-policy">Service, Refund &amp; Cancellation Policy</Link>.</p>,
        },
      ]}
    />
  );
}
