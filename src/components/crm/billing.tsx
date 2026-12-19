"use client";

import { useState } from "react";
import { Check, Copy, Link2, Plus, Trash2 } from "lucide-react";
import { Input, Select } from "@/components/ui/fields";
import { buttonClass } from "@/components/ui/button";
import { addCustomerItem, createPaymentLink, savePaymentPlan, setAgreementStatus } from "@/lib/crm/actions/billing";
import { saveService, adjustStock } from "@/lib/crm/actions/inventory";
import { GST_RATES, PAYMENT_PLANS, splitAmount } from "@/lib/crm/billing";
import { CheckboxField, SelectField, TextAreaField, TextField } from "./fields";
import { CrmForm, Modal } from "./interactive";
import { useToast } from "./toast";

type Opt = { value: string; label: string };
export type ServiceOption = { id: string; code: string; name: string; unit_price: number; gst_rate: number; sla_days: number | null; track_stock: boolean; stock_qty: number };

const gstOptions = GST_RATES.map((r) => ({ value: String(r), label: r === 0 ? "0% (exempt / nil)" : `${r}%` }));

// ---------------------------------------------------------------------------
// Service catalogue
// ---------------------------------------------------------------------------
export function ServiceForm({ service, currency, defaultRate, trigger }: {
  service?: Record<string, unknown>; currency: string; defaultRate: number; trigger: React.ReactNode;
}) {
  const s = (k: string) => (service?.[k] === null || service?.[k] === undefined ? null : String(service[k]));
  const [track, setTrack] = useState(Boolean(service?.track_stock));
  return (
    <Modal title={service ? `Edit ${s("name")}` : "Add service / item"} trigger={trigger} triggerVariant={service ? "ghost" : "primary"} size="lg">
      <CrmForm action={saveService} submitLabel={service ? "Save" : "Add to catalogue"}>
        {service && <input type="hidden" name="id" value={String(service.id)} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name" name="name" required defaultValue={s("name")} placeholder="e.g. Canada visitor visa filing" className="sm:col-span-2" />
          <TextField label="Category" name="category" defaultValue={s("category")} placeholder="Visa filing, Insurance, Courier…" />
          <TextField label="SAC / HSN code" name="sac_code" defaultValue={s("sac_code")} placeholder="998599" hint="Printed on invoices and agreements" />
          <TextField label={`Price excl. GST (${currency})`} name="unit_price" type="number" min={0} step="0.01" required defaultValue={s("unit_price") ?? "0"} />
          <SelectField label="GST rate" name="gst_rate" allowEmpty={false} options={gstOptions} defaultValue={s("gst_rate") ?? String(defaultRate)} />
          <TextField label="Service timeline / SLA (days)" name="sla_days" type="number" min={0} step="1" defaultValue={s("sla_days")} hint="Working time promised to the client, printed on the agreement" />
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="track_stock" checked={track} onChange={(e) => setTrack(e.target.checked)} className="size-4 accent-brand-600" />Track stock (physical items, vouchers, insurance policies…)</label>
          </div>
          {track && <>
            <TextField label="Quantity in stock" name="stock_qty" type="number" min={0} step="1" defaultValue={s("stock_qty") ?? "0"} />
            <TextField label="Low-stock alert at" name="low_stock_at" type="number" min={0} step="1" defaultValue={s("low_stock_at")} />
          </>}
          <TextAreaField label="Description" name="description" defaultValue={s("description")} rows={2} className="sm:col-span-2" />
          {service && <CheckboxField name="is_active" label="Active (can be added to customers)" defaultChecked={Boolean(service.is_active)} />}
        </div>
      </CrmForm>
    </Modal>
  );
}

export function StockAdjust({ id, name }: { id: string; name: string }) {
  return (
    <Modal title={`Adjust stock — ${name}`} trigger="Stock ±" triggerVariant="secondary" size="sm">
      <CrmForm action={adjustStock} submitLabel="Update stock">
        <input type="hidden" name="id" value={id} />
        <TextField label="Change" name="change" type="number" step="1" required hint="Positive to add stock, negative to remove" />
        <TextField label="Note" name="note" placeholder="Purchase, damage, correction…" />
      </CrmForm>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Add a service to a customer
// ---------------------------------------------------------------------------
export function AddItemForm({ customerId, services, currency, defaultRate }: { customerId: string; services: ServiceOption[]; currency: string; defaultRate: number }) {
  const [svc, setSvc] = useState<ServiceOption | null>(null);
  const [key, setKey] = useState(0);
  return (
    <Modal title="Add service" trigger={<><Plus className="size-4" />Add service</>} size="lg">
      <CrmForm action={addCustomerItem} submitLabel="Add to package">
        <input type="hidden" name="customer_id" value={customerId} />
        <input type="hidden" name="service_id" value={svc?.id ?? ""} />
        <label className="block text-sm font-medium">From catalogue
          <Select className="mt-1" value={svc?.id ?? ""} onChange={(e) => { setSvc(services.find((s) => s.id === e.target.value) ?? null); setKey((k) => k + 1); }}>
            <option value="">Custom item (not in catalogue)</option>
            {services.map((s) => (
              <option key={s.id} value={s.id} disabled={s.track_stock && s.stock_qty <= 0}>
                {s.name} — {new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(s.unit_price)} + {s.gst_rate}% GST{s.track_stock ? ` · ${s.stock_qty} in stock` : ""}
              </option>
            ))}
          </Select>
        </label>
        <div key={key} className="grid gap-4 sm:grid-cols-3">
          <TextField label="Description" name="description" required defaultValue={svc?.name} className="sm:col-span-3" />
          <TextField label="Quantity" name="quantity" type="number" min={0.01} step="0.01" required defaultValue="1" />
          <TextField label={`Unit price excl. GST (${currency})`} name="unit_price" type="number" min={0} step="0.01" required defaultValue={svc ? String(svc.unit_price) : ""} />
          <TextField label={`Discount (${currency})`} name="discount" type="number" min={0} step="0.01" defaultValue="0" />
          <SelectField label="GST rate" name="gst_rate" allowEmpty={false} options={gstOptions} defaultValue={String(svc?.gst_rate ?? defaultRate)} />
          <TextField label="SLA (days)" name="sla_days" type="number" min={0} step="1" defaultValue={svc?.sla_days ?? null} />
        </div>
      </CrmForm>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Payment plan editor
// ---------------------------------------------------------------------------
type Row = { label: string; due_date: string; amount: string };

export function PaymentPlanEditor({ customerId, packageAmount, currency, initial, today }: {
  customerId: string; packageAmount: number; currency: string; initial: { label: string; due_date: string | null; amount: number }[]; today: string;
}) {
  const [rows, setRows] = useState<Row[]>(initial.length ? initial.map((r) => ({ label: r.label, due_date: r.due_date ?? "", amount: String(r.amount) })) : []);
  const sum = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const fmt = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  function applyPreset(key: string) {
    const plan = PAYMENT_PLANS.find((p) => p.key === key);
    if (!plan) return;
    const amounts = splitAmount(packageAmount, plan.split);
    setRows(amounts.map((a, i) => ({ label: plan.labels[i], due_date: i === 0 ? today : "", amount: String(a) })));
  }
  const mismatch = rows.length > 0 && Math.abs(sum - packageAmount) > 0.5;
  return (
    <Modal title="Payment plan" description={`Package ${fmt(packageAmount)} — split it into installments with due dates.`} trigger={initial.length ? "Edit plan" : <><Plus className="size-4" />Set payment plan</>} triggerVariant={initial.length ? "secondary" : "primary"} size="lg">
      <CrmForm action={savePaymentPlan} submitLabel="Save plan">
        <input type="hidden" name="customer_id" value={customerId} />
        <div className="flex flex-wrap gap-2">
          {PAYMENT_PLANS.map((p) => <button key={p.key} type="button" onClick={() => applyPreset(p.key)} className={buttonClass("secondary", "sm")} disabled={packageAmount <= 0}>{p.label}</button>)}
        </div>
        <div className="space-y-2">
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-xl border border-line p-2 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
              <Input name="label" value={r.label} onChange={(e) => set(i, { label: e.target.value })} placeholder="Label" aria-label={`Installment ${i + 1} label`} className="col-span-2 sm:col-span-1" />
              <Input name="due_date" type="date" value={r.due_date} onChange={(e) => set(i, { due_date: e.target.value })} aria-label={`Installment ${i + 1} due date`} />
              <Input name="amount" type="number" min={0.01} step="0.01" value={r.amount} onChange={(e) => set(i, { amount: e.target.value })} placeholder="Amount" aria-label={`Installment ${i + 1} amount`} />
              <button type="button" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))} className={buttonClass("ghost", "sm", "text-danger")} aria-label="Remove installment"><Trash2 className="size-4" /></button>
            </div>
          ))}
          {!rows.length && <p className="rounded-xl bg-canvas p-3 text-sm text-muted">No installments — choose a plan above or add rows. Saving an empty plan clears it.</p>}
          <button type="button" onClick={() => setRows((rs) => [...rs, { label: `Installment ${rs.length + 1}`, due_date: "", amount: String(Math.max(0, Math.round((packageAmount - sum) * 100) / 100) || "") }])} className={buttonClass("secondary", "sm")}><Plus className="size-4" />Add installment</button>
        </div>
        <p className={mismatch ? "text-sm font-medium text-danger" : "text-sm text-muted"}>Total of installments: {fmt(sum)}{mismatch ? ` — must equal the package (${fmt(packageAmount)})` : ""}</p>
      </CrmForm>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Online payment link
// ---------------------------------------------------------------------------
export function PaymentLinkForm({ customerId, currency, suggested, installments, canWhatsApp, gateway }: {
  customerId: string; currency: string; suggested: number; installments: (Opt & { amount: number })[]; canWhatsApp: boolean; gateway: string;
}) {
  const [amount, setAmount] = useState(suggested > 0 ? String(suggested) : "");
  const [purpose, setPurpose] = useState("");
  const [key, setKey] = useState(0);
  return (
    <Modal title="Collect payment online" description={gateway === "mock" ? "Test mode — no real payment gateway is connected yet." : "The client pays on a secure hosted checkout (UPI, cards, net banking). The receipt is created automatically."}
      trigger={<><Link2 className="size-4" />Payment link</>} triggerVariant="secondary">
      <CrmForm action={createPaymentLink} submitLabel="Create link">
        <input type="hidden" name="customer_id" value={customerId} />
        {installments.length > 0 && (
          <label className="block text-sm font-medium">For installment
            <Select className="mt-1" name="installment_id" defaultValue="" onChange={(e) => {
              const i = installments.find((x) => x.value === e.target.value);
              if (i) { setAmount(String(i.amount)); setPurpose(i.label.split(" — ")[0]); setKey((k) => k + 1); }
            }}>
              <option value="">General payment</option>
              {installments.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
            </Select>
          </label>
        )}
        <div key={key} className="grid gap-4 sm:grid-cols-2">
          <TextField label={`Amount (${currency})`} name="amount" type="number" min={0.01} step="0.01" required defaultValue={amount} />
          <TextField label="Purpose" name="purpose" defaultValue={purpose} placeholder="Advance, 2nd installment…" />
        </div>
        {canWhatsApp && <CheckboxField name="send_whatsapp" label="Send the link to the client on WhatsApp" defaultChecked />}
      </CrmForm>
    </Modal>
  );
}

export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const toast = useToast();
  return (
    <button type="button" className={buttonClass("secondary", "sm")} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { toast("Couldn't copy — select the link manually.", "error"); }
    }}>{done ? <Check className="size-4" /> : <Copy className="size-4" />}{label}</button>
  );
}

// ---------------------------------------------------------------------------
// Agreement status
// ---------------------------------------------------------------------------
export function MarkAgreementSigned({ id, defaultName }: { id: string; defaultName: string }) {
  return (
    <Modal title="Mark agreement as signed" trigger="Mark signed" triggerVariant="primary" size="sm">
      <CrmForm action={setAgreementStatus} submitLabel="Mark signed">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="signed" />
        <TextField label="Signed by" name="signed_by_name" defaultValue={defaultName} required />
        <p className="text-xs text-muted">Upload the signed copy under Documents for the record.</p>
      </CrmForm>
    </Modal>
  );
}
