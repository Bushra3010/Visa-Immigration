"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { Notice } from "@/components/ui/primitives";
import { idleState } from "@/lib/forms";
import { submitLandingLead } from "@/lib/leads/actions";
import { ATTRIBUTION_KEYS, PIPELINES } from "@/lib/seo/pipelines";
import type { Pipeline } from "@/lib/seo/types";
import { Honeypot } from "./honeypot";
import { SuccessPanel } from "./success-panel";

const ATTRIBUTION_STORE = "nv_attribution";

/**
 * Short, pipeline-specific enquiry form for the SEO landing pages. Only
 * contact details are required; the qualification questions help route and
 * prioritise the lead. Campaign parameters from the landing URL are kept for
 * the browser session and sent with the enquiry.
 */
export function LandingLeadForm({ pagePath, pipeline, hasDestination }: { pagePath: string; pipeline: Pipeline; hasDestination: boolean }) {
  const [state, action, pending] = useActionState(submitLandingLead, idleState);
  const formRef = useRef<HTMLFormElement>(null);
  const config = PIPELINES[pipeline];
  const fields = config.fields.filter((f) => !(hasDestination && f.name === "destination"));
  const err = (k: string) => (state.status === "error" ? state.fieldErrors?.[k] : undefined);

  // Campaign parameters from the first landing URL are remembered for the browser session.
  const attribution = useRef<Record<string, string>>({});
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let found: Record<string, string> = {};
    for (const key of ATTRIBUTION_KEYS) {
      const value = params.get(key);
      if (value) found[key] = value;
    }
    try {
      if (Object.keys(found).length > 0) sessionStorage.setItem(ATTRIBUTION_STORE, JSON.stringify(found));
      else found = JSON.parse(sessionStorage.getItem(ATTRIBUTION_STORE) ?? "{}");
    } catch {
      // Storage unavailable (private mode): attribution from this URL still applies.
    }
    attribution.current = found;
  }, []);

  // Filled at submit time because React resets uncontrolled inputs after each action.
  const fillAttribution = () => {
    for (const key of ATTRIBUTION_KEYS) {
      const input = formRef.current?.elements.namedItem(`attr_${key}`);
      const value = attribution.current[key];
      if (input instanceof HTMLInputElement) input.value = typeof value === "string" ? value : "";
    }
  };

  if (state.status === "success") {
    return (
      <SuccessPanel title="Enquiry received" reference={state.data?.reference} demo={state.data?.demo}>
        <p>A counsellor from our {config.team.toLowerCase()} desk will contact you shortly.</p>
      </SuccessPanel>
    );
  }

  return (
    <form ref={formRef} action={action} onSubmit={fillAttribution} className="relative grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm sm:grid-cols-2" noValidate>
      <Honeypot />
      <input type="hidden" name="pagePath" value={pagePath} />
      {ATTRIBUTION_KEYS.map((key) => <input key={key} type="hidden" name={`attr_${key}`} defaultValue="" />)}
      <div className="sm:col-span-2">
        <h2 className="text-lg font-semibold text-ink">{config.formTitle}</h2>
        <p className="mt-1 text-sm text-ink-soft">Share a few details and a counsellor will call you back. No documents needed at this stage.</p>
      </div>
      {state.status === "error" && state.message && <Notice tone="danger" className="sm:col-span-2">{state.message}</Notice>}
      <Field label="Full name" htmlFor="ll-name" required error={err("fullName")} className="sm:col-span-2"><Input id="ll-name" name="fullName" autoComplete="name" /></Field>
      <Field label="Mobile" htmlFor="ll-mobile" required error={err("mobile")}><Input id="ll-mobile" name="mobile" type="tel" autoComplete="tel" /></Field>
      <Field label={config.emailLabel ?? "Email"} htmlFor="ll-email" required error={err("email")}><Input id="ll-email" name="email" type="email" autoComplete="email" /></Field>
      {fields.map((f) => {
        const id = `ll-${f.name}`;
        return (
          <Field key={f.name} label={f.label} htmlFor={id} className={f.wide ? "sm:col-span-2" : undefined}>
            {f.type === "select" ? (
              <Select id={id} name={`q_${f.name}`} defaultValue="">
                <option value="">Select</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
            ) : (
              <Input id={id} name={`q_${f.name}`} type={f.type} placeholder={f.placeholder} min={f.type === "number" ? 0 : undefined} inputMode={f.type === "number" ? "numeric" : undefined} />
            )}
          </Field>
        );
      })}
      <Field label="Anything else we should know? (optional)" htmlFor="ll-message" error={err("message")} className="sm:col-span-2"><Textarea id="ll-message" name="message" rows={2} /></Field>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-2 text-xs text-ink-soft">
          <input type="checkbox" name="consent" className="mt-0.5 size-4 rounded border-line" aria-invalid={!!err("consent")} />
          <span>I agree to be contacted by NewVisa about my enquiry by phone, WhatsApp or email. Please do not send passport or bank documents through this form.</span>
        </label>
        {err("consent") && <p className="mt-1 text-xs text-danger">{err("consent")}</p>}
      </div>
      <div className="sm:col-span-2"><Button type="submit" variant="accent" size="lg" className="w-full" disabled={pending}>{pending ? "Sending…" : "Request a call back"}</Button></div>
    </form>
  );
}
