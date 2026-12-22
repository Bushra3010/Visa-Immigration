import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { site, siteAddress } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms that apply when you use the ${site.name} website and our visa and immigration consultancy services.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      description="The terms that apply to this website and to our consultancy services."
      sections={[
        {
          id: "who",
          title: "1. Who we are",
          body: (
            <p>
              This website is operated by <strong>{site.business.tradeName}</strong>, a {site.business.constitution.toLowerCase()} owned by {site.business.proprietor}
              {" "}(GSTIN {site.business.gstin}, Udyam {site.business.udyam}), {siteAddress}, {site.contact.address.country} (&quot;NewVisa&quot;, &quot;we&quot;, &quot;us&quot;).
              By using the website or our services you agree to these terms.
            </p>
          ),
        },
        {
          id: "role",
          title: "2. Our role — no guarantee of outcome",
          body: (
            <>
              <p>
                NewVisa is a private visa and immigration consultancy. We are <strong>not</strong> a government authority, embassy, consulate or visa application centre,
                and we have no influence over their decisions.
              </p>
              <ul>
                <li>Every visa and immigration decision is made solely by the relevant government authority.</li>
                <li>We do not guarantee approval, a processing time, or any job offer, admission, sponsorship or settlement outcome.</li>
                <li>Results of our online eligibility assessment, and any advice before a full review of your documents, are preliminary guidance only.</li>
                <li>Processing times, fees and requirements are set by the authorities and can change without notice. Figures we share are indicative.</li>
              </ul>
            </>
          ),
        },
        {
          id: "scope",
          title: "3. Scope of Services & Legal Representation",
          body: <p>{site.legalScope}</p>,
        },
        {
          id: "services",
          title: "4. Our services and your agreement with us",
          body: (
            <p>
              The exact services, deliverables, professional charges and refund terms for your case are set out in a written quotation or service agreement that you
              accept before work begins. Government fees and third-party charges (such as visa application centre, biometrics, language-test, translation or courier
              fees) are shown separately from our professional charges. If anything in your service agreement differs from these general terms, the service agreement applies.
              See <Link href="/process">Our Process</Link> for what we do and do not do.
            </p>
          ),
        },
        {
          id: "client",
          title: "5. Your responsibilities",
          body: (
            <ul>
              <li>Give us complete, accurate and truthful information, and tell us promptly about any change in your circumstances.</li>
              <li>Provide only genuine documents. We will not submit documents we believe are false or misleading, and we may end our services if asked to.</li>
              <li>Review every form and document before it is submitted in your name — you remain responsible for your application.</li>
              <li>Pay government and third-party fees when due, and attend appointments, biometrics and interviews you book.</li>
              <li>Share sensitive documents only through your secure client portal or in person — never through the enquiry form or ordinary email.</li>
            </ul>
          ),
        },
        {
          id: "website",
          title: "6. Using this website",
          body: (
            <>
              <p>
                Website content is general information, not legal advice for your case. We work to keep it accurate, but immigration rules change frequently — always
                confirm requirements with the relevant government authority before you act.
              </p>
              <p>
                You must not misuse the website, attempt to access other people&apos;s accounts or data, or submit false enquiries. You are responsible for keeping your
                client-portal login details confidential.
              </p>
            </>
          ),
        },
        {
          id: "liability",
          title: "7. Liability",
          body: (
            <p>
              We provide our services with reasonable care and skill. We are not liable for decisions, delays or fee changes by government authorities or third parties,
              or for losses caused by inaccurate or incomplete information or documents you provide. Nothing in these terms limits any liability that cannot be limited
              under Indian law, including your rights under the Consumer Protection Act, 2019.
            </p>
          ),
        },
        {
          id: "privacy",
          title: "8. Privacy",
          body: <p>How we collect, use, keep and delete your personal data is explained in our <Link href="/privacy">Privacy Policy</Link>.</p>,
        },
        {
          id: "complaints",
          title: "9. Complaints, governing law and changes",
          body: (
            <>
              <p>If something goes wrong, please use our <Link href="/grievance">grievance redressal procedure</Link> first — we aim to resolve every complaint directly.</p>
              <p>These terms are governed by the laws of India, and the courts at New Delhi have jurisdiction. We may update these terms; the date at the top shows the latest version.</p>
            </>
          ),
        },
      ]}
    />
  );
}
