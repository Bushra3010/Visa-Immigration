"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Notice } from "@/components/ui/primitives";
import { site } from "@/lib/site";

export function SuccessPanel({ title, reference, demo, queued, children }: {
  title: string; reference?: string; demo?: boolean; queued?: boolean; children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Bring the confirmation and its reference number into view (long forms leave the visitor scrolled down).
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, []);
  return (
    <div ref={ref} className="scroll-mt-24 rounded-2xl border border-line bg-white p-8 text-center" role="status">
      <CheckCircle2 className="mx-auto size-12 text-success" />
      <h2 className="mt-4 text-2xl font-semibold text-ink">{title}</h2>
      {reference && (
        <p className="mt-2 text-ink-soft">
          Your reference number is <span className="font-mono font-semibold text-ink">{reference}</span>. Please quote it when you contact us.
        </p>
      )}
      {queued && (
        <Notice tone="warning" className="mx-auto mt-4 max-w-md text-left">
          We received your details, but our system was slow to confirm them, so our team has been alerted to process them by hand.
          If you don&apos;t hear from us within one working day, please call {site.contact.phone} and quote your reference.
        </Notice>
      )}
      {demo && (
        <Notice tone="warning" className="mx-auto mt-4 max-w-md text-left">
          Preview mode: this site is using demo data, so your submission was not stored. Please contact us directly to reach a counsellor.
        </Notice>
      )}
      {children && <div className="mt-6 text-ink-soft">{children}</div>}
    </div>
  );
}
