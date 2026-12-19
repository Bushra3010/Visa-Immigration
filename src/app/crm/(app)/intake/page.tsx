import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader, Pill, Table, TBody, Td, THead, Th, Tr, Tabs } from "@/components/crm/blocks";
import { ActionButton, ConfirmButton } from "@/components/crm/interactive";
import { closeIntakeFailure, convertIntakeFailure } from "@/lib/crm/actions/intake";
import { requireCrm } from "@/lib/crm/auth";
import { getCrmConfig } from "@/lib/crm/config";
import { fmtDateTime } from "@/lib/crm/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Website intake alerts" };

const FORM_LABEL: Record<string, string> = { eligibility_form: "Eligibility assessment", consultation: "Consultation request", enquiry: "Contact enquiry" };

export default async function IntakePage({ searchParams }: PageProps<"/crm/intake">) {
  await requireCrm("leads.create");
  const sp = await searchParams;
  const tab = sp.tab === "resolved" ? "resolved" : "open";
  const config = await getCrmConfig();
  const supabase = await createClient();
  let q = supabase
    .from("lead_intake_failures")
    .select("id, code, form, full_name, email, mobile, source_page, payload, error, created_at, resolved_at, resolved_by, resolution_note, lead:leads(id, code)")
    .order("created_at", { ascending: false })
    .limit(100);
  q = tab === "open" ? q.is("resolved_at", null) : q.not("resolved_at", "is", null);
  const [{ data }, { count: openCount }] = await Promise.all([
    q,
    supabase.from("lead_intake_failures").select("id", { count: "exact", head: true }).is("resolved_at", null),
  ]);

  return (
    <>
      <PageHeader
        title="Website intake alerts"
        description="Website submissions that could not be saved to the CRM automatically. Each one keeps the visitor's full answers — convert it to a lead or close it with a note. Nothing is discarded."
      />
      <Tabs tabs={[{ key: "open", label: "Needs action", count: openCount ?? 0 }, { key: "resolved", label: "Resolved" }]} active={tab} base="/crm/intake" params={{}} />
      {!data?.length ? (
        <Empty title={tab === "open" ? "No failed submissions" : "Nothing resolved yet"} description={tab === "open" ? "Every website enquiry has reached the CRM." : undefined} />
      ) : (
        <Table minWidth={980}>
          <THead><Th>Received</Th><Th>Reference</Th><Th>Form</Th><Th>Contact</Th><Th>Page</Th><Th>Error / outcome</Th><Th className="text-right">Actions</Th></THead>
          <TBody>
            {data.map((r) => {
              const lead = r.lead as unknown as { id: string; code: string } | null;
              return (
                <Tr key={r.id}>
                  <Td className="whitespace-nowrap text-xs">{fmtDateTime(r.created_at)}</Td>
                  <Td className="font-mono text-xs">{r.code}</Td>
                  <Td><Pill tone="warning">{FORM_LABEL[r.form] ?? r.form}</Pill></Td>
                  <Td className="text-xs">
                    <span className="block font-medium text-ink">{r.full_name ?? "—"}</span>
                    {r.email && <a href={`mailto:${r.email}`} className="block text-brand-700">{r.email}</a>}
                    {r.mobile && <a href={`tel:${r.mobile.replace(/\s/g, "")}`} className="block text-brand-700">{r.mobile}</a>}
                  </Td>
                  <Td className="max-w-40 truncate text-xs text-muted" title={r.source_page ?? ""}>{r.source_page ?? "—"}</Td>
                  <Td className="max-w-sm text-xs">
                    {r.resolved_at ? (
                      <>
                        <span className="block">{r.resolution_note}</span>
                        <span className="text-muted">{config.staffName(r.resolved_by ?? "")} · {fmtDateTime(r.resolved_at)}</span>
                        {lead && <Link href={`/crm/leads/${lead.id}`} className="block font-medium text-brand-700">Open {lead.code}</Link>}
                      </>
                    ) : (
                      <details>
                        <summary className="cursor-pointer text-danger">{(r.error ?? "Unknown error").slice(0, 80)}</summary>
                        <pre className="mt-1 max-h-60 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-canvas p-2 text-[11px]">{JSON.stringify(r.payload, null, 2)}</pre>
                      </details>
                    )}
                  </Td>
                  <Td className="text-right">
                    {!r.resolved_at && (
                      <div className="flex justify-end gap-2">
                        <ActionButton action={convertIntakeFailure} fields={{ id: r.id }} variant="primary">Create lead</ActionButton>
                        <ConfirmButton action={closeIntakeFailure} fields={{ id: r.id }} title="Close this alert?" message="Use this when the enquiry was handled another way, e.g. it duplicates an existing lead." confirmLabel="Close alert" variant="primary" triggerVariant="secondary" requireReason="How was it handled?">
                          Close
                        </ConfirmButton>
                      </div>
                    )}
                  </Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      )}
    </>
  );
}
