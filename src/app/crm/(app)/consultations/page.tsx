import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Empty, filterControl, FilterBar, PageHeader, Pagination, StatusPill, Table, Tabs, TBody, Td, THead, Th, Tr } from "@/components/crm/blocks";
import { ConsultationActions } from "@/components/crm/consultations";
import { buttonClass } from "@/components/ui/button";
import { can, requireCrm } from "@/lib/crm/auth";
import { getCrmConfig } from "@/lib/crm/config";
import { splitIst } from "@/lib/crm/dates";
import { fmtDateTime, relativeTime, titleCase } from "@/lib/crm/format";
import { searchTerm } from "@/lib/crm/schemas";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Consultations" };
const PAGE_SIZE = 25;
const VIEWS = ["requested", "confirmed", "completed", "no_show", "cancelled", "all"];

export default async function ConsultationsPage({ searchParams }: PageProps<"/crm/consultations">) {
  const viewer = await requireCrm("leads.view");
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const term = searchTerm(str("q"));
  // A search looks through every status unless one was picked.
  const view = VIEWS.includes(str("status")) ? str("status") : term ? "all" : "requested";
  const page = Math.max(1, Number(str("page")) || 1);
  const config = await getCrmConfig();
  const supabase = await createClient();

  let q = supabase
    .from("consultations")
    .select("id, code, full_name, email, mobile, destination_country, visa_type, preferred_at, consultation_type, status, notes, created_at, lead:leads(id, code, assigned_counsellor_id)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (view !== "all") q = q.eq("status", view);
  if (term) q = q.or(["code", "full_name", "email", "mobile"].map((c) => `${c}.ilike.*${term}*`).join(","));
  const head = (status: string) => supabase.from("consultations").select("id", { count: "exact", head: true }).eq("status", status);
  const [{ data, count, error }, requested, confirmed] = await Promise.all([q, head("requested"), head("confirmed")]);
  if (error) console.error("Consultations query failed", error);

  return (
    <>
      <PageHeader title="Consultations" description="Bookings from the website's consultation form. Each one is attached to a lead." />
      <Tabs base="/crm/consultations" params={sp} param="status" active={view} tabs={[
        { key: "requested", label: "To confirm", count: requested.count ?? 0 }, { key: "confirmed", label: "Confirmed", count: confirmed.count ?? 0 },
        { key: "completed", label: "Completed" }, { key: "no_show", label: "No show" }, { key: "cancelled", label: "Cancelled" }, { key: "all", label: "All" },
      ]} />
      <FilterBar action="/crm/consultations">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={str("q")} placeholder="CN- number, name, phone or email" className={`${filterControl} w-full pl-9`} aria-label="Search consultations" />
        </div>
        <button className={buttonClass("primary", "sm")}>Search</button>
        {term && <Link href="/crm/consultations" className="text-sm text-muted hover:text-ink">Reset</Link>}
      </FilterBar>
      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">Consultations could not be loaded. Refresh the page; if it stays like this, check that the latest database migration has been applied.</p>
      ) : !data?.length ? (
        <div className="rounded-2xl border border-line bg-white"><Empty title={view === "requested" ? "No bookings waiting" : "No consultations here"} description="New bookings from the website appear here straight away." /></div>
      ) : (
        <Table minWidth={1040}>
          <THead><Th>Booking</Th><Th>Client</Th><Th>Interested in</Th><Th>Preferred time (IST)</Th><Th>Lead</Th><Th>Assigned</Th><Th>Status</Th><Th className="text-right">Actions</Th></THead>
          <TBody>
            {data.map((c) => {
              const lead = c.lead as unknown as { id: string; code: string; assigned_counsellor_id: string | null } | null;
              return (
                <Tr key={c.id}>
                  <Td><span className="font-mono text-xs font-semibold">{c.code}</span><span className="block text-xs text-muted">{relativeTime(c.created_at)}</span></Td>
                  <Td className="text-xs">
                    <span className="block text-sm font-medium text-ink">{c.full_name}</span>
                    <a href={`tel:${c.mobile.replace(/\s/g, "")}`} className="block text-brand-700">{c.mobile}</a>
                    <a href={`mailto:${c.email}`} className="text-brand-700">{c.email}</a>
                  </Td>
                  <Td className="max-w-56 text-xs"><span className="block text-ink">{config.label("destination_country", c.destination_country)}</span><span className="text-muted">{config.label("visa_category", c.visa_type)}</span>
                    {c.notes && <span className="mt-1 line-clamp-2 text-ink-soft" title={c.notes}>“{c.notes}”</span>}</Td>
                  <Td className="whitespace-nowrap text-xs">{fmtDateTime(c.preferred_at)}<span className="block text-muted">{titleCase(c.consultation_type)}</span></Td>
                  <Td>{lead ? <Link href={`/crm/leads/${lead.id}`} className="font-mono text-xs font-semibold text-brand-700 hover:underline">{lead.code}</Link> : "—"}</Td>
                  <Td className="text-xs">{config.staffName(lead?.assigned_counsellor_id ?? null)}</Td>
                  <Td><StatusPill status={c.status} /></Td>
                  <Td className="text-right">{can(viewer, "leads.edit") && <ConsultationActions id={c.id} code={c.code} status={c.status} {...splitIst(c.preferred_at)} />}</Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      )}
      <Pagination page={page} pageSize={PAGE_SIZE} total={count ?? 0} base="/crm/consultations" params={sp} />
    </>
  );
}
