"use client";

import { useState } from "react";
import { Check, CheckCheck, Clock, KeyRound, Send, Smartphone, TriangleAlert } from "lucide-react";
import { Select, Textarea } from "@/components/ui/fields";
import { buttonClass } from "@/components/ui/button";
import { pairWhatsApp, sendWhatsAppMessage } from "@/lib/crm/actions/whatsapp";
import { cn } from "@/lib/utils";
import { TextField } from "./fields";
import { CrmForm, useFieldError } from "./interactive";

export type WaMessage = { id: string; direction: "in" | "out"; body: string | null; status: string; error: string | null; created_at: string; sender: string | null; contact_name: string | null };

const timeFmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function Tick({ status }: { status: string }) {
  if (status === "failed") return <TriangleAlert className="size-3.5 text-red-200" aria-label="Failed" />;
  if (status === "read") return <CheckCheck className="size-3.5 text-sky-200" aria-label="Read" />;
  if (status === "delivered") return <CheckCheck className="size-3.5" aria-label="Delivered" />;
  if (status === "queued") return <Clock className="size-3.5" aria-label="Queued" />;
  return <Check className="size-3.5" aria-label="Sent" />;
}

export function WhatsAppThread({ messages, emptyHint }: { messages: WaMessage[]; emptyHint?: string }) {
  if (!messages.length) return <p className="py-8 text-center text-sm text-muted">{emptyHint ?? "No WhatsApp messages yet."}</p>;
  // Oldest first, like a chat.
  const list = [...messages].reverse();
  return (
    <ol className="max-h-[60vh] space-y-2 overflow-y-auto rounded-xl bg-[#efeae2] p-3" aria-label="WhatsApp conversation">
      {list.map((m) => (
        <li key={m.id} className={cn("flex", m.direction === "out" ? "justify-end" : "justify-start")}>
          <div className={cn("max-w-[80%] rounded-xl px-3 py-2 text-sm shadow-xs", m.direction === "out" ? (m.status === "failed" ? "bg-red-700 text-white" : "bg-pine-700 text-white") : "bg-white text-ink")}>
            {m.direction === "in" && m.contact_name && <p className="mb-0.5 text-[11px] font-semibold text-brand-700">{m.contact_name}</p>}
            <p className="whitespace-pre-wrap break-words">{m.body ?? <i>(no text)</i>}</p>
            <p className={cn("mt-1 flex items-center justify-end gap-1 text-[10px]", m.direction === "out" ? "text-white/70" : "text-muted")}>
              {m.direction === "out" && m.sender && <span>{m.sender} ·</span>}
              {timeFmt.format(new Date(m.created_at))}
              {m.direction === "out" && <Tick status={m.status} />}
            </p>
            {m.status === "failed" && m.error && <p className="mt-1 text-[11px] text-red-100">Not sent: {m.error}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function MessageBox({ templates }: { templates: { key: string; label: string; text: string }[] }) {
  const [text, setText] = useState("");
  const error = useFieldError("text");
  return (
    <div className="space-y-2">
      {templates.length > 0 && (
        <Select aria-label="Insert a template" value="" onChange={(e) => { const t = templates.find((x) => x.key === e.target.value); if (t) setText(t.text); }} className="h-9 text-sm">
          <option value="">Quick replies…</option>
          {templates.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </Select>
      )}
      <Textarea name="text" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a WhatsApp message…" maxLength={4000} aria-label="Message" aria-invalid={error ? true : undefined} />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

export function WhatsAppComposer({ leadId, customerId, phone, templates, disabledReason }: {
  leadId?: string; customerId?: string; phone?: string; templates: { key: string; label: string; text: string }[]; disabledReason?: string | null;
}) {
  const [sent, setSent] = useState(0);
  if (disabledReason) return <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{disabledReason}</p>;
  return (
    <CrmForm action={sendWhatsAppMessage} submitLabel="Send on WhatsApp" pendingLabel="Sending…" onSuccess={() => setSent((n) => n + 1)}
      footer={<span className="mr-auto flex items-center gap-1 text-xs text-muted"><Send className="size-3.5" />Sent from the company WhatsApp number</span>}>
      {leadId && <input type="hidden" name="lead_id" value={leadId} />}
      {customerId && <input type="hidden" name="customer_id" value={customerId} />}
      {phone && <input type="hidden" name="phone" value={phone} />}
      <MessageBox key={`${leadId ?? customerId ?? phone}-${sent}`} templates={templates} />
    </CrmForm>
  );
}

export function PairWhatsApp() {
  const [code, setCode] = useState<{ code: string; expiresAt: string } | null>(null);
  return (
    <div className="space-y-4">
      <CrmForm action={pairWhatsApp} submitLabel="Get pairing code" pendingLabel="Requesting code…" onSuccess={(s) => setCode((s.data as { code: string; expiresAt: string }) ?? null)}>
        <TextField label="Business WhatsApp number" name="phone" type="tel" required placeholder="+91 81300 91200" hint="The number on the phone that will be linked, with country code" />
      </CrmForm>
      {code && (
        <div className="rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-5 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-brand-800"><KeyRound className="size-4" />Pairing code</p>
          <p className="mt-2 font-mono text-4xl font-black tracking-[0.3em] text-ink">{code.code.length === 8 ? `${code.code.slice(0, 4)}-${code.code.slice(4)}` : code.code}</p>
          <p className="mt-2 text-xs text-muted">Valid for a few minutes. Refresh this page once linked.</p>
        </div>
      )}
      <ol className="space-y-1.5 text-sm text-ink-soft">
        <li className="flex gap-2"><Smartphone className="mt-0.5 size-4 shrink-0 text-brand-600" />On the business phone open WhatsApp → <b>Settings → Linked devices → Link a device</b>.</li>
        <li className="pl-6">Tap <b>“Link with phone number instead”</b> (below the camera) — no QR scan needed.</li>
        <li className="pl-6">Enter the 8-character code shown here. The CRM is connected once WhatsApp shows the new device.</li>
      </ol>
    </div>
  );
}

export function ConversationPicker({ value, options }: { value: string; options: { value: string; label: string }[] }) {
  return (
    <form action="/crm/whatsapp" className="flex gap-2">
      <Select name="phone" defaultValue={value} onChange={(e) => e.target.form?.requestSubmit()} aria-label="Conversation" className="h-9 text-sm">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Select>
      <noscript><button className={buttonClass("secondary", "sm")}>Open</button></noscript>
    </form>
  );
}
