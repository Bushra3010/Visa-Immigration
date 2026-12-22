import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COPY = {
  standard: {
    title: "Regulatory Alignment & Official Standards",
    text: "All eligibility assessments, financial checklists, and documentation guidelines prepared by NewVisa® Global Odyssey are aligned with current published requirements of the respective national immigration authorities (including UK Visas and Immigration, IRCC Canada, U.S. Department of State, Australian Department of Home Affairs, German Federal Foreign Office, and Schengen Diplomatic Missions).",
    cta: "Verify Your Eligibility & Document Checklist",
  },
  evisa: {
    title: "Official Authorization & Nationality Compliance",
    text: "Electronic travel systems (eVisa, ETA, ESTA, and K-ETA) operate under strict passport-nationality rules. Most standard Indian passport holders require full consular visas rather than ETA/ESTA systems, while eligible e-Visa destinations require exact biometric photo dimensions, confirmed itinerary alignment, and zero-error form entries to prevent automated portal rejections. Our team verifies your passport eligibility and manages end-to-end compliance.",
    cta: "Check Your Passport Eligibility & Apply with Expert Review",
  },
} as const;

const reviewDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * Names the official authorities in plain text and leads to a consultation.
 * Deliberately has no outbound links (link-removal directive, Dec 2026).
 */
export function RegulatoryNotice({ variant = "standard", authorities = [], lastReviewed, href = "/consultation", className }: {
  variant?: keyof typeof COPY; authorities?: string[]; lastReviewed?: string; href?: string; className?: string;
}) {
  const copy = COPY[variant];
  return (
    <div className={cn("rounded-xl border border-brand-200 bg-brand-50 p-5 text-sm leading-relaxed text-ink-soft", className)}>
      <p><strong className="text-ink">{copy.title}:</strong> {copy.text}</p>
      <p className="mt-3 italic">Transparency Notice: NewVisa® Global Odyssey is an independent consultancy. Final visa decisions, fees, and processing timelines are determined solely by the relevant embassy or government authority.</p>
      {authorities.length > 0 && (
        <div className="mt-4">
          <p className="font-semibold text-ink">Official sources</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{authorities.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      )}
      {lastReviewed && <p className="mt-3">Last reviewed: <time dateTime={lastReviewed}>{reviewDate(lastReviewed)}</time></p>}
      <ButtonLink href={href} className="mt-4 h-auto min-h-11 py-2.5 text-left">{copy.cta}<ArrowRight aria-hidden className="size-4 shrink-0" /></ButtonLink>
    </div>
  );
}
