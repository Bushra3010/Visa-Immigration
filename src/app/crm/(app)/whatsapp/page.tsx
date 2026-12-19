import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, MessageCircle, PlugZap, Wifi, WifiOff } from "lucide-react";
import { Empty, PageHeader, Panel, Pill } from "@/components/crm/blocks";
import { ConfirmButton } from "@/components/crm/interactive";
import { PairWhatsApp, WhatsAppComposer, WhatsAppThread, type WaMessage } from "@/components/crm/whatsapp";
import { logoutWhatsApp } from "@/lib/crm/actions/whatsapp";
import { can, requireCrm } from "@/lib/crm/auth";
import { getCrmConfig } from "@/lib/crm/config";
import { relativeTime } from "@/lib/crm/format";
import { whatsappTemplates } from "@/lib/crm/whatsapp";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { isWhatsAppConfigured, whatsappGateway, type GatewayStatus } from "@/lib/whatsapp/gateway";

export const metadata: Metadata = { title: "WhatsApp" };

type Row = { id: string; phone: string; direction: "in" | "out"; body: string | null; status: string; error: string | null; created_at: string; sent_by: string | null; contact_name: string | null; lead_id: string | null; customer_id: string | null };

export default async function WhatsAppPage({ searchParams }: PageProps<"/crm/whatsapp">) {
  const viewer = await requireCrm("whatsapp.view");
  const sp = await searchParams;
  const supabase = await createClient();
  const config = await getCrmConfig();
  const configured = isWhatsAppConfigured();

  let status: GatewayStatus | null = null;
  let statusError: string | null = null;
  if (configured) {
    try { status = await whatsappGateway.status(); } catch (err) { statusError = err instanceof Error ? err.message : "Gateway unreachable"; }
  }

  const { data } = await supabase.from("crm_whatsapp_messages").select("id, phone, direction, body, status, error, created_at, sent_by, contact_name, lead_id, customer_id").order("created_at", { ascending: false }).limit(1000);
  const rows = (data ?? []) as Row[];
  const convos = new Map<string, { last: Row; name: string | null; lead_id: string | null; customer_id: string | null }>();
  for (const r of rows) {
    const c = convos.get(r.phone);
    if (!c) convos.set(r.phone, { last: r, name: r.contact_name, lead_id: r.lead_id, customer_id: r.customer_id });
    else {
      c.name ??= r.contact_name; c.lead_id ??= r.lead_id; c.customer_id ??= r.customer_id;
    }
  }
  // Names for linked customers / leads.
  const custIds = [...new Set([...convos.values()].map((c) => c.customer_id).filter(Boolean))] as string[];
  const leadIds = [...new Set([...convos.values()].map((c) => c.lead_id).filter(Boolean))] as string[];
  const [{ data: custs }, { data: leads }] = await Promise.all([
    custIds.length ? supabase.from("crm_customers").select("id, full_name, code").in("id", custIds.slice(0, 300)) : Promise.resolve({ data: [] }),
    leadIds.length ? supabase.from("leads").select("id, full_name, code").in("id", leadIds.slice(0, 300)) : Promise.resolve({ data: [] }),
  ]);
  const custMap = new Map((custs ?? []).map((c) => [c.id, c]));
  const leadMap = new Map((leads ?? []).map((l) => [l.id, l]));
  const label = (c: { name: string | null; lead_id: string | null; customer_id: string | null }, phone: string) =>
    (c.customer_id && custMap.get(c.customer_id)?.full_name) || (c.lead_id && leadMap.get(c.lead_id)?.full_name) || c.name || `+${phone}`;

  const selected = typeof sp.phone === "string" && convos.has(sp.phone) ? sp.phone : [...convos.keys()][0];
  const conv = selected ? convos.get(selected)! : null;
  const thread: WaMessage[] = selected ? rows.filter((r) => r.phone === selected).slice(0, 200).map((r) => ({
    id: r.id, direction: r.direction, body: r.body, status: r.status, error: r.error, created_at: r.created_at, contact_name: r.contact_name, sender: r.sent_by ? config.staffName(r.sent_by) : null,
  })) : [];
  const connected = status?.state === "open";

  return (
    <>
      <PageHeader title="WhatsApp" description="Chat with leads and clients from the company WhatsApp number. Messages are matched to leads and customers by phone number." />

      <div className="grid gap-4 xl:grid-cols-[340px_1fr]">
        <div className="space-y-4">
          <Panel title="Connection" action={connected ? <Pill tone="success"><Wifi className="mr-1 size-3.5" />Connected</Pill> : <Pill tone="neutral"><WifiOff className="mr-1 size-3.5" />Not connected</Pill>}>
            {!configured ? (
              <div className="space-y-2 text-sm text-ink-soft">
                <p className="flex items-center gap-2 font-medium text-ink"><PlugZap className="size-4 text-brand-600" />Gateway not configured</p>
                <p>Deploy the <code className="rounded bg-canvas px-1">whatsapp-gateway</code> service (see its README) and set <code className="rounded bg-canvas px-1">WHATSAPP_GATEWAY_URL</code>, <code className="rounded bg-canvas px-1">WHATSAPP_GATEWAY_TOKEN</code> and <code className="rounded bg-canvas px-1">WHATSAPP_WEBHOOK_SECRET</code> for the CRM.</p>
              </div>
            ) : statusError ? (
              <p className="text-sm text-danger">Can&apos;t reach the WhatsApp gateway: {statusError}</p>
            ) : connected ? (
              <div className="space-y-3 text-sm">
                <p>Linked number: <b className="font-mono">+{status!.phone}</b>{status!.name && <> ({status!.name})</>}</p>
                {can(viewer, "whatsapp.edit") && <ConfirmButton action={logoutWhatsApp} fields={{}} title="Disconnect WhatsApp?" message="The CRM stops sending and receiving WhatsApp messages until the number is linked again." confirmLabel="Disconnect" triggerVariant="secondary"><LogOut className="size-4" />Disconnect</ConfirmButton>}
              </div>
            ) : can(viewer, "whatsapp.edit") ? (
              <>
                {status?.lastError && <p className="mb-3 text-xs text-danger">Last error: {status.lastError}</p>}
                <PairWhatsApp />
              </>
            ) : <p className="text-sm text-muted">Ask an administrator to link the company WhatsApp number.</p>}
          </Panel>

          <Panel title="Conversations" bodyClassName="p-0">
            {convos.size ? (
              <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
                {[...convos.entries()].map(([phone, c]) => (
                  <li key={phone}>
                    <Link href={`/crm/whatsapp?phone=${phone}`} className={cn("block px-4 py-3 hover:bg-canvas", phone === selected && "bg-brand-50")}>
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{label(c, phone)}</span>
                        <span className="shrink-0 text-[11px] text-muted">{relativeTime(c.last.created_at)}</span>
                      </span>
                      <span className="flex items-center gap-1 truncate text-xs text-muted">{c.last.direction === "out" && "You: "}{c.last.body ?? "…"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <Empty title="No conversations yet" description="Messages appear here once WhatsApp is connected." icon={<MessageCircle className="size-6" />} />}
          </Panel>
        </div>

        <Panel title={conv && selected ? label(conv, selected) : "Conversation"} description={selected ? `+${selected}` : undefined}
          action={conv && (conv.customer_id ? <Link href={`/crm/customers/${conv.customer_id}?tab=whatsapp`} className="text-sm font-medium text-brand-700">Open customer</Link> : conv.lead_id ? <Link href={`/crm/leads/${conv.lead_id}?tab=whatsapp`} className="text-sm font-medium text-brand-700">Open lead</Link> : <Pill tone="warning">Not linked to a lead</Pill>)}>
          {selected ? (
            <div className="space-y-4">
              <WhatsAppThread messages={thread} />
              {can(viewer, "whatsapp.create") && (
                <WhatsAppComposer customerId={conv?.customer_id ?? undefined} leadId={conv?.customer_id ? undefined : conv?.lead_id ?? undefined}
                  phone={selected} templates={whatsappTemplates({ name: conv ? label(conv, selected) : "", company: config.company.name })}
                  disabledReason={!connected ? "WhatsApp is not connected — messages can't be sent right now." : null} />
              )}
            </div>
          ) : <Empty title="Select a conversation" />}
        </Panel>
      </div>
    </>
  );
}
