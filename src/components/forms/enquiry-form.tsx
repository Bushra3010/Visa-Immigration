"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { buttonClass, Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { Notice } from "@/components/ui/primitives";
import { track } from "@/lib/analytics";
import { idleState } from "@/lib/forms";
import { submitEnquiry } from "@/lib/leads/actions";
import type { Option } from "@/lib/leads/options";
import { Attribution, PrivacyNotice } from "./form-extras";
import { Honeypot } from "./honeypot";
import { SuccessPanel } from "./success-panel";

export function EnquiryForm({ countryOptions }: { countryOptions: Option[] }) {
  const [state, action, pending] = useActionState(submitEnquiry, idleState);
  const err = (k: string) => (state.status === "error" ? state.fieldErrors?.[k] : undefined);
  const v = state.values ?? {};

  useEffect(() => {
    if (state.status === "success" && !state.data?.demo) track("enquiry_submit", { reference: state.data?.reference });
  }, [state]);

  if (state.status === "success") {
    return (
      <SuccessPanel title="Enquiry received" reference={state.data?.reference} demo={state.data?.demo} queued={state.data?.queued}>
        <p>A member of our team will contact you within one working day. The quickest next step is a consultation with a counsellor.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/consultation" className={buttonClass("primary")}>Book a consultation</Link>
          <Link href="/eligibility" className={buttonClass("secondary")}>Check my eligibility</Link>
        </div>
      </SuccessPanel>
    );
  }

  // Re-mounting on each error response restores the visitor's typed values.
  return (
    <form key={JSON.stringify(v)} action={action} className="relative grid gap-4 rounded-2xl border border-line bg-white p-6 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Attribution />
      {state.status === "error" && state.message && <Notice tone="danger" className="sm:col-span-2">{state.message}</Notice>}
      <Field label="Full name" htmlFor="e-name" required error={err("fullName")}>
        <Input id="e-name" name="fullName" autoComplete="name" defaultValue={v.fullName} aria-invalid={!!err("fullName")} />
      </Field>
      <Field label="Mobile" htmlFor="e-mobile" required error={err("mobile")}>
        <Input id="e-mobile" name="mobile" type="tel" autoComplete="tel" defaultValue={v.mobile} placeholder="+91 98765 43210" aria-invalid={!!err("mobile")} />
      </Field>
      <Field label="Email" htmlFor="e-email" required error={err("email")}>
        <Input id="e-email" name="email" type="email" autoComplete="email" defaultValue={v.email} aria-invalid={!!err("email")} />
      </Field>
      <Field label="Interested in (optional)" htmlFor="e-country">
        <Select id="e-country" name="country" defaultValue={v.country ?? ""}>
          <option value="">Any destination</option>
          {countryOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Field>
      <Field label="Message" htmlFor="e-message" required error={err("message")} className="sm:col-span-2">
        <Textarea id="e-message" name="message" rows={4} defaultValue={v.message} aria-invalid={!!err("message")} />
      </Field>
      <div className="space-y-3 sm:col-span-2">
        <PrivacyNotice purpose="answer your enquiry" />
        <label className="flex gap-3 text-sm text-ink-soft">
          <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} className="mt-0.5 size-4 shrink-0 accent-brand-600" aria-invalid={!!err("consent")} />
          <span>I agree to NewVisa contacting me about my enquiry by phone, email or WhatsApp.</span>
        </label>
        {err("consent") && <p className="text-xs text-danger">{err("consent")}</p>}
      </div>
      <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={pending}>{pending ? "Sending…" : "Submit enquiry"}</Button></div>
    </form>
  );
}
