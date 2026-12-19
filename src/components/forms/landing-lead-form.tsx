"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { Notice } from "@/components/ui/primitives";
import { track } from "@/lib/analytics";
import { idleState } from "@/lib/forms";
import { submitLandingLead } from "@/lib/leads/actions";
import { PIPELINES } from "@/lib/seo/pipelines";
import type { Pipeline } from "@/lib/seo/types";
import { Attribution, PrivacyNotice } from "./form-extras";
import { Honeypot } from "./honeypot";
import { SuccessPanel } from "./success-panel";

/**
 * Short, pipeline-specific enquiry form for the SEO landing pages. Only
 * contact details are required; the qualification questions help route and
 * prioritise the lead.
 */
export function LandingLeadForm({ pagePath, pipeline, hasDestination }: { pagePath: string; pipeline: Pipeline; hasDestination: boolean }) {
  const [state, action, pending] = useActionState(submitLandingLead, idleState);
  const config = PIPELINES[pipeline];
  const fields = config.fields.filter((f) => !(hasDestination && f.name === "destination"));
  const err = (k: string) => (state.status === "error" ? state.fieldErrors?.[k] : undefined);
  const v = state.values ?? {};

  useEffect(() => {
    if (state.status === "success" && !state.data?.demo) track("enquiry_submit", { reference: state.data?.reference, pipeline });
  }, [state, pipeline]);

  if (state.status === "success") {
    return (
      <SuccessPanel title="Enquiry received" reference={state.data?.reference} demo={state.data?.demo} queued={state.data?.queued}>
        <p>A counsellor from our {config.team.toLowerCase()} desk will contact you shortly.</p>
      </SuccessPanel>
    );
  }

  return (
    // Re-mounting on each error response restores the visitor's typed values.
    <form key={JSON.stringify(v)} action={action} className="relative grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm sm:grid-cols-2" noValidate>
      <Honeypot />
      <input type="hidden" name="pagePath" value={pagePath} />
      <Attribution />
      <div className="sm:col-span-2">
        <h2 className="text-lg font-semibold text-ink">{config.formTitle}</h2>
        <p className="mt-1 text-sm text-ink-soft">Share a few details and a counsellor will call you back. No documents needed at this stage.</p>
      </div>
      {state.status === "error" && state.message && <Notice tone="danger" className="sm:col-span-2">{state.message}</Notice>}
      <Field label="Full name" htmlFor="ll-name" required error={err("fullName")} className="sm:col-span-2"><Input id="ll-name" name="fullName" autoComplete="name" defaultValue={v.fullName} aria-invalid={!!err("fullName")} /></Field>
      <Field label="Mobile" htmlFor="ll-mobile" required error={err("mobile")}><Input id="ll-mobile" name="mobile" type="tel" autoComplete="tel" defaultValue={v.mobile} placeholder="+91 98765 43210" aria-invalid={!!err("mobile")} /></Field>
      <Field label={config.emailLabel ?? "Email"} htmlFor="ll-email" required error={err("email")}><Input id="ll-email" name="email" type="email" autoComplete="email" defaultValue={v.email} aria-invalid={!!err("email")} /></Field>
      {fields.map((f) => {
        const id = `ll-${f.name}`;
        return (
          <Field key={f.name} label={f.label} htmlFor={id} className={f.wide ? "sm:col-span-2" : undefined}>
            {f.type === "select" ? (
              <Select id={id} name={`q_${f.name}`} defaultValue={v[`q_${f.name}`] ?? ""}>
                <option value="">Select</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
            ) : (
              <Input id={id} name={`q_${f.name}`} type={f.type} defaultValue={v[`q_${f.name}`]} placeholder={f.placeholder} min={f.type === "number" ? 0 : undefined} inputMode={f.type === "number" ? "numeric" : undefined} />
            )}
          </Field>
        );
      })}
      <Field label="Anything else we should know? (optional)" htmlFor="ll-message" error={err("message")} className="sm:col-span-2"><Textarea id="ll-message" name="message" rows={2} defaultValue={v.message} /></Field>
      <div className="space-y-3 sm:col-span-2">
        <PrivacyNotice purpose="answer your enquiry" />
        <label className="flex gap-3 text-sm text-ink-soft">
          <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} className="mt-0.5 size-4 shrink-0 accent-brand-600" aria-invalid={!!err("consent")} />
          <span>I agree to NewVisa contacting me about my enquiry by phone, email or WhatsApp.</span>
        </label>
        {err("consent") && <p className="text-xs text-danger">{err("consent")}</p>}
      </div>
      <div className="sm:col-span-2"><Button type="submit" variant="accent" size="lg" className="w-full" disabled={pending}>{pending ? "Sending…" : "Request a call back"}</Button></div>
    </form>
  );
}
