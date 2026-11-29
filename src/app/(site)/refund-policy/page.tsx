import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Service, Refund & Cancellation Policy",
  description: "How NewVisa charges for its services, how government fees are handled, and how cancellations and refunds work.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Service, Refund & Cancellation Policy"
      description="How our charges work, and what happens if you cancel."
      sections={[
        {
          id: "free",
          title: "1. Free services",
          body: <p>The online eligibility assessment and the initial response to your enquiry are free. You are under no obligation to engage us afterwards.</p>,
        },
        {
          id: "charges",
          title: "2. Two separate kinds of charges",
          body: (
            <>
              <ul>
                <li><strong>Government and third-party fees</strong> — visa and application fees, biometrics, visa application centre, language-test, translation, courier and similar charges. These are set by the authority or provider, may change without notice, and are paid to them (directly by you, or by us on your behalf with a receipt).</li>
                <li><strong>NewVisa professional service charges</strong> — our fee for advice, documentation and application support, quoted in writing for your case before work starts, with GST shown where applicable.</li>
              </ul>
              <p>We always show these separately. Every payment made to NewVisa is acknowledged with a receipt.</p>
            </>
          ),
        },
        {
          id: "cancel",
          title: "3. Cancelling our services",
          body: (
            <p>
              You can cancel at any time by writing to <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> or through your counsellor, quoting your client ID.
              We will stop work and confirm the cancellation in writing.
            </p>
          ),
        },
        {
          id: "refunds",
          title: "4. Refunds",
          body: (
            <ul>
              <li><strong>Government and third-party fees</strong> already paid to an authority or provider can only be refunded if that authority or provider refunds them. We will help you request any refund they allow.</li>
              <li><strong>Our service charges</strong> are refunded according to the stage of work completed, as set out in your service agreement. Work already delivered (for example a completed consultation, document review or prepared application) is not refundable.</li>
              <li>If we are unable to provide a service we agreed to, we refund the charges for the part not delivered.</li>
              <li>A visa refusal is a decision of the authority and does not by itself make our service charges refundable, unless your service agreement says otherwise.</li>
              <li>Approved refunds are paid to the original payment method within 15 working days of approval.</li>
            </ul>
          ),
        },
        {
          id: "disputes",
          title: "5. Questions and disputes",
          body: <p>If you disagree with a charge or a refund decision, please raise it through our <Link href="/grievance">grievance redressal procedure</Link>.</p>,
        },
      ]}
    />
  );
}
