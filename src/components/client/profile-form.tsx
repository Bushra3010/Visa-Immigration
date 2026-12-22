"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import { Check, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { StatusPill } from "@/components/crm/blocks";
import { SelectField, TextAreaField, TextField } from "@/components/crm/fields";
import { CrmForm, useFieldError } from "@/components/crm/interactive";
import { useToast } from "@/components/crm/toast";
import { Button, buttonClass } from "@/components/ui/button";
import { removeClientDocument, saveClientSection, submitClientProfile, uploadClientDocument } from "@/lib/crm/actions/client-portal";
import { PROFILE_SECTIONS, type ProfileData } from "@/lib/crm/client-profile";
import { bytes } from "@/lib/crm/format";
import { idleState } from "@/lib/forms";
import { cn } from "@/lib/utils";

type DocType = { key: string; label: string; required: boolean };
type ClientFile = { id: string; doc_type: string; file_name: string; size_bytes: number; status: string; remarks: string | null };

const MAX_BYTES = 10 * 1024 * 1024;
const DOCS = PROFILE_SECTIONS.length;
const REVIEW = DOCS + 1;
const STEPS = [...PROFILE_SECTIONS.map((s) => s.title), "Documents", "Review & submit"];

export function ClientWizard({ token, data, done, types, files }: { token: string; data: ProfileData; done: string[]; types: DocType[]; files: ClientFile[] }) {
  const docsDone = types.filter((t) => t.required).every((t) => files.some((f) => f.doc_type === t.key && f.status !== "rejected"));
  const isDone = (i: number) => (i < DOCS ? done.includes(PROFILE_SECTIONS[i].key) : i === DOCS ? docsDone : false);
  const [step, setStep] = useState(() => {
    const next = STEPS.findIndex((_, i) => !isDone(i));
    return next === -1 ? REVIEW : next;
  });
  const top = useRef<HTMLDivElement>(null);
  const go = useCallback((i: number) => {
    setStep(i);
    top.current?.scrollIntoView({ block: "start" });
  }, []);
  const section = PROFILE_SECTIONS[step];
  const missing = STEPS.slice(0, REVIEW).map((title, i) => ({ title, i })).filter(({ i }) => !isDone(i));
  const next = useCallback(() => go(step + 1), [go, step]);

  return (
    <div ref={top} className="mt-6 scroll-mt-4">
      <nav aria-label="Steps">
        <p className="mb-2 text-sm font-semibold text-ink-soft sm:hidden">Step {step + 1} of {STEPS.length}</p>
        <ol className="flex flex-wrap gap-2">
          {STEPS.map((title, i) => (
            <li key={title}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} aria-label={`${title}${isDone(i) ? " (complete)" : ""}`}
                className={cn("flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border px-2.5 text-sm font-semibold",
                  i === step ? "border-brand-600 bg-brand-600 text-white" : isDone(i) ? "border-brand-200 bg-brand-50 text-brand-700" : "border-line bg-white text-ink-soft")}>
                {isDone(i) ? <Check aria-hidden className="size-4" /> : <span aria-hidden>{i + 1}</span>}
                <span className={cn(i !== step && "hidden sm:inline")}>{title}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <section className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-6">
        {section && (
          <>
            <h2 className="text-xl font-bold">{section.title}</h2>
            <p className="mb-5 mt-1 text-sm text-ink-soft">{section.description}</p>
            <CrmForm key={section.key} action={saveClientSection} submitLabel="Save and continue" onSuccess={next}
              footer={step > 0 && <Button type="button" variant="secondary" size="sm" onClick={() => go(step - 1)}>Back</Button>}>
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="section" value={section.key} />
              <div className="grid gap-4 sm:grid-cols-2">
                {section.fields.map((f) => {
                  const common = { label: f.label, name: f.name, defaultValue: data[section.key]?.[f.name], required: f.required, hint: f.hint };
                  if (f.type === "select") return <SelectField key={f.name} {...common} options={f.options ?? []} />;
                  if (f.type === "textarea") return <TextAreaField key={f.name} {...common} maxLength={f.max} className="sm:col-span-2" />;
                  return <TextField key={f.name} {...common} type={f.type ?? "text"} placeholder={f.placeholder} autoComplete={f.autoComplete ?? "off"} maxLength={f.type === "date" ? undefined : f.max ?? 254} />;
                })}
              </div>
            </CrmForm>
          </>
        )}

        {step === DOCS && (
          <>
            <h2 className="text-xl font-bold">Documents</h2>
            <p className="mb-5 mt-1 text-sm text-ink-soft">Clear scans or photos as PDF, JPG or PNG, up to 10 MB each. You can add several files to one item. Upload what applies to you; items marked * are needed to submit.</p>
            <ClientDocuments token={token} types={types} files={files} canRemove />
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => go(step - 1)}>Back</Button>
              <Button type="button" size="sm" onClick={next}>Continue</Button>
            </div>
          </>
        )}

        {step === REVIEW && (
          <>
            <h2 className="text-xl font-bold">Review &amp; submit</h2>
            {missing.length > 0 ? (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <p className="font-semibold">Still to complete:</p>
                <ul className="mt-1 space-y-1">{missing.map(({ title, i }) => <li key={title}><button type="button" className="underline" onClick={() => go(i)}>{title}</button></li>)}</ul>
              </div>
            ) : (
              <CrmForm action={submitClientProfile} submitLabel="Submit profile" pendingLabel="Submitting…" className="mt-3"
                footer={<Button type="button" variant="secondary" size="sm" onClick={() => go(DOCS)}>Back</Button>}>
                <p className="text-sm text-ink-soft">Everything needed is filled in. After you submit, answers can only be changed by asking your consultant.</p>
                <input type="hidden" name="token" value={token} />
                <Declaration />
                <TextField label="Your full name (as signature)" name="declaration_name" required autoComplete="name" maxLength={120} />
              </CrmForm>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function Declaration() {
  const error = useFieldError("declaration");
  return (
    <div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="declaration" className="mt-0.5 size-4 shrink-0 accent-brand-600" aria-invalid={error ? true : undefined} />
        <span>I confirm that these details and documents are true and complete, and I agree to them being used to prepare my visa application.</span>
      </label>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

export function ClientDocuments({ token, types, files, canRemove }: { token: string; types: DocType[]; files: ClientFile[]; canRemove: boolean }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {types.map((t) => <DocumentRow key={t.key} token={token} type={t} files={files.filter((f) => f.doc_type === t.key)} canRemove={canRemove} />)}
    </ul>
  );
}

function DocumentRow({ token, type, files, canRemove }: { token: string; type: DocType; files: ClientFile[]; canRemove: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const toast = useToast();

  function upload(list: FileList | null) {
    const chosen = [...(list ?? [])];
    if (input.current) input.current.value = "";
    if (!chosen.length) return;
    setError("");
    start(async () => {
      for (const file of chosen) {
        if (file.size > MAX_BYTES) { setError(`${file.name} is larger than 10 MB.`); return; }
        const fd = new FormData();
        fd.set("token", token);
        fd.set("doc_type", type.key);
        fd.set("file", file);
        try {
          const res = await uploadClientDocument(idleState, fd);
          if (res.status !== "success") { setError(`${file.name}: ${res.message ?? "Upload failed."}`); return; }
          toast(res.message ?? "Uploaded.");
        } catch {
          setError(`${file.name} didn't upload. Check your connection and try again.`);
          return;
        }
      }
    });
  }

  function remove(id: string) {
    setError("");
    start(async () => {
      const fd = new FormData();
      fd.set("token", token);
      fd.set("id", id);
      const res = await removeClientDocument(idleState, fd).catch(() => null);
      if (res?.status !== "success") setError(res?.message ?? "Couldn't remove that file. Please try again.");
    });
  }

  return (
    <li className="px-3 py-3 sm:px-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold">{type.label}{type.required && <span className="text-danger"> *</span>}</span>
        <button type="button" disabled={pending} onClick={() => input.current?.click()} className={buttonClass("secondary", "sm", "shrink-0")} aria-label={`Upload ${type.label}`}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}{pending ? "Please wait…" : files.length ? "Add file" : "Upload"}
        </button>
        <input ref={input} type="file" multiple hidden accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" aria-label={type.label} data-doc-type={type.key} onChange={(e) => upload(e.target.files)} />
      </div>
      {files.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
              <FileText aria-hidden className="size-4 shrink-0 text-brand-600" />
              <span className="min-w-0 max-w-full truncate">{f.file_name}</span><span className="text-muted">{bytes(f.size_bytes)}</span>
              <StatusPill status={f.status} label={{ pending: "Received", verified: "Accepted", rejected: "Please replace" }[f.status]} />
              {canRemove && f.status === "pending" && <button type="button" disabled={pending} onClick={() => remove(f.id)} aria-label={`Remove ${f.file_name}`} className="rounded p-1 text-muted hover:bg-red-50 hover:text-danger"><Trash2 className="size-4" /></button>}
              {f.remarks && <span className="w-full rounded bg-red-50 px-2 py-1 text-red-800">{f.remarks}</span>}
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
    </li>
  );
}
