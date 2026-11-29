import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { site, siteAddress } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses, protects, keeps and deletes your personal data.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="What personal data we collect, why, who can see it, how long we keep it and how to exercise your rights."
      sections={[
        {
          id: "controller",
          title: "1. Who is responsible for your data",
          body: (
            <p>
              {site.business.tradeName} ({siteAddress}) decides how your personal data is used and is responsible for it under the Digital Personal Data Protection
              Act, 2023 and the Information Technology Act, 2000. Questions or requests: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> or our{" "}
              <Link href="/grievance">Grievance Officer</Link>.
            </p>
          ),
        },
        {
          id: "collect",
          title: "2. What we collect",
          body: (
            <ul>
              <li><strong>Enquiry and assessment details</strong> — name, email, mobile, nationality, country of residence, preferred destination and visa category, date of birth, education, work experience and language-test scores.</li>
              <li><strong>Consultation details</strong> — preferred date, time and format, and anything you choose to tell us.</li>
              <li><strong>Client records</strong> (only if you become a client) — documents you upload, application details, payments and receipts, and messages with your counsellor.</li>
              <li><strong>Technical data</strong> — the page you submitted a form from, campaign tags in the link you followed, and, if analytics is enabled, anonymised usage statistics from Google Analytics.</li>
            </ul>
          ),
        },
        {
          id: "use",
          title: "3. Why we use it",
          body: (
            <>
              <ul>
                <li>To review your eligibility and give you preliminary guidance.</li>
                <li>To contact you about your enquiry by phone, email or WhatsApp, and to arrange consultations.</li>
                <li>To provide our services if you become a client, including preparing applications you ask us to submit.</li>
                <li>To issue invoices and receipts and meet our tax and accounting obligations.</li>
                <li>To keep the website secure and to understand, in aggregate, how it is used.</li>
              </ul>
              <p>We rely on your consent, which you give when you submit a form, and you can withdraw it at any time. We never sell your data or use it for unrelated marketing.</p>
            </>
          ),
        },
        {
          id: "share",
          title: "4. Who can see it",
          body: (
            <ul>
              <li><strong>Our staff</strong> — only the people handling your enquiry or case, under role-based access controls. Access is logged.</li>
              <li><strong>Authorities and their official partners</strong> — embassies, immigration departments and official visa application centres, only when you instruct us to submit an application.</li>
              <li><strong>Service providers</strong> who host or operate our systems (cloud database and file storage, email delivery, analytics), under contracts that require them to protect your data. Some of these providers may store data outside India.</li>
              <li>Anyone else only where the law requires it.</li>
            </ul>
          ),
        },
        {
          id: "security",
          title: "5. How we protect it",
          body: (
            <>
              <p>
                The website is served only over encrypted HTTPS connections. Client documents are kept in private, access-controlled storage and are shown only through
                short-lived secure links; uploads are checked for file type and size. Staff accounts use individual logins with permissions limited to their role, and
                sensitive actions are recorded in an audit log.
              </p>
              <p><strong>Please do not send passports, bank statements or other sensitive documents through the enquiry form, chat or ordinary email.</strong> Use your client portal, or bring them to our office.</p>
            </>
          ),
        },
        {
          id: "retention",
          title: "6. How long we keep it",
          body: (
            <ul>
              <li>Enquiries and assessments that do not lead to a client engagement: deleted or anonymised within 24 months of our last contact with you.</li>
              <li>Uploaded identity and supporting documents: deleted within 12 months after your case is closed, unless you ask us to keep them for a future application.</li>
              <li>Invoices, receipts and the records needed for tax and accounting: kept for the period required by Indian tax law (currently up to 8 years).</li>
            </ul>
          ),
        },
        {
          id: "rights",
          title: "7. Your rights",
          body: (
            <>
              <p>You can ask us to: tell you what data we hold about you; correct or complete it; delete it (unless we must keep it by law); withdraw your consent; or nominate someone to act for you.</p>
              <p>
                Email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> with the subject &quot;Data request&quot;. We will confirm your identity before acting, and reply
                within the timelines in our <Link href="/grievance">grievance procedure</Link>. If you are not satisfied, you may complain to the Data Protection Board of India.
              </p>
            </>
          ),
        },
        {
          id: "cookies",
          title: "8. Cookies",
          body: (
            <p>
              We use essential cookies to keep you signed in to the client portal and to protect forms from abuse. If analytics is enabled we use Google Analytics cookies
              to measure visits in aggregate, with IP anonymisation; these do not identify you to us.
            </p>
          ),
        },
      ]}
    />
  );
}
