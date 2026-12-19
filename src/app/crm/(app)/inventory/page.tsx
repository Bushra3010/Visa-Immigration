import type { Metadata } from "next";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { Empty, FilterBar, filterControl, PageHeader, Pill, StatCard, StatusPill, Table, TBody, Td, THead, Th, Tr } from "@/components/crm/blocks";
import { ServiceForm, StockAdjust } from "@/components/crm/billing";
import { AutoSubmit, ConfirmButton } from "@/components/crm/interactive";
import { deleteService } from "@/lib/crm/actions/inventory";
import { can, requireCrm } from "@/lib/crm/auth";
import { getCrmConfig } from "@/lib/crm/config";
import { money } from "@/lib/crm/format";
import { searchTerm } from "@/lib/crm/schemas";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Services & Inventory" };

export default async function InventoryPage({ searchParams }: PageProps<"/crm/inventory">) {
  const viewer = await requireCrm("inventory.view");
  const sp = await searchParams;
  const supabase = await createClient();
  const config = await getCrmConfig();
  const term = searchTerm(typeof sp.q === "string" ? sp.q : undefined);
  const show = typeof sp.show === "string" ? sp.show : "active";

  let q = supabase.from("crm_services").select("*").order("is_active", { ascending: false }).order("category", { nullsFirst: false }).order("name");
  if (term) q = q.or(`name.ilike.*${term}*,code.ilike.*${term}*,category.ilike.*${term}*,sac_code.ilike.*${term}*`);
  if (show === "active") q = q.eq("is_active", true);
  if (show === "low") q = q.eq("track_stock", true);
  const [{ data }, { data: sold }] = await Promise.all([q.limit(500), supabase.from("crm_customer_items").select("service_id, quantity, total").not("service_id", "is", null).limit(5000)]);
  let rows = data ?? [];
  if (show === "low") rows = rows.filter((s) => s.stock_qty <= (s.low_stock_at ?? 0));

  const soldBy = new Map<string, { qty: number; value: number }>();
  for (const i of sold ?? []) {
    const cur = soldBy.get(i.service_id!) ?? { qty: 0, value: 0 };
    soldBy.set(i.service_id!, { qty: cur.qty + Number(i.quantity), value: cur.value + Number(i.total) });
  }
  const all = data ?? [];
  const lowCount = all.filter((s) => s.track_stock && s.stock_qty <= (s.low_stock_at ?? 0)).length;
  const fin = can(viewer, "finance.view") || can(viewer, "payments.view");

  return (
    <>
      <PageHeader title="Services & Inventory" description="Price list with GST and service timelines (SLA). Services added to a customer build their package amount and agreement."
        actions={can(viewer, "inventory.create") && <ServiceForm currency={config.currency} defaultRate={config.gst.default_rate} trigger={<><Plus className="size-4" />Add service</>} />} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Active services" value={all.filter((s) => s.is_active).length} tone="brand" />
        <StatCard label="Stock-tracked items" value={all.filter((s) => s.track_stock).length} tone="violet" />
        <StatCard label="Low / out of stock" value={lowCount} tone={lowCount ? "red" : "green"} href="/crm/inventory?show=low" />
        {fin && <StatCard label="Sold (all time)" value={money([...soldBy.values()].reduce((s, v) => s + v.value, 0), config.currency)} tone="green" />}
      </div>

      <FilterBar action="/crm/inventory">
        <input name="q" defaultValue={term} placeholder="Name, code, category, SAC" className={`${filterControl} w-64`} aria-label="Search" />
        <AutoSubmit>
          <select name="show" defaultValue={show} className={filterControl} aria-label="Show">
            <option value="active">Active</option><option value="all">All (incl. inactive)</option><option value="low">Low stock</option>
          </select>
        </AutoSubmit>
      </FilterBar>

      {rows.length ? (
        <Table minWidth={900}>
          <THead><Th>Service / item</Th><Th>Category</Th><Th>SAC</Th><Th className="text-right">Price</Th><Th>GST</Th><Th className="text-right">Price incl. GST</Th><Th>SLA</Th><Th>Stock</Th><Th>Sold</Th><Th /></THead>
          <TBody>{rows.map((s) => {
            const low = s.track_stock && s.stock_qty <= (s.low_stock_at ?? 0);
            const sale = soldBy.get(s.id);
            return (
              <Tr key={s.id}>
                <Td><p className="font-semibold">{s.name}</p><p className="font-mono text-xs text-muted">{s.code}{!s.is_active && <> · <StatusPill status="inactive" /></>}</p></Td>
                <Td className="text-xs">{s.category ?? "—"}</Td>
                <Td className="font-mono text-xs">{s.sac_code ?? "—"}</Td>
                <Td className="text-right tabular-nums">{money(s.unit_price, config.currency)}</Td>
                <Td>{Number(s.gst_rate)}%</Td>
                <Td className="text-right font-semibold tabular-nums">{money(Math.round(Number(s.unit_price) * (100 + Number(s.gst_rate))) / 100, config.currency)}</Td>
                <Td className="text-xs">{s.sla_days !== null ? `${s.sla_days} days` : "—"}</Td>
                <Td>{s.track_stock ? <Pill tone={s.stock_qty <= 0 ? "danger" : low ? "warning" : "success"}>{s.stock_qty} in stock</Pill> : <span className="text-xs text-muted">Service</span>}</Td>
                <Td className="text-xs tabular-nums">{sale ? `${sale.qty}${fin ? ` · ${money(sale.value, config.currency)}` : ""}` : "—"}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    {s.track_stock && can(viewer, "inventory.edit") && <StockAdjust id={s.id} name={s.name} />}
                    {can(viewer, "inventory.edit") && <ServiceForm service={s} currency={config.currency} defaultRate={config.gst.default_rate} trigger={<Pencil className="size-4" />} />}
                    {can(viewer, "inventory.delete") && <ConfirmButton action={deleteService} fields={{ id: s.id }} title={`Delete ${s.name}?`} message="Services already sold to customers are deactivated instead, so past agreements and packages stay intact." confirmLabel="Delete"><Trash2 className="size-4" /></ConfirmButton>}
                  </div>
                </Td>
              </Tr>
            );
          })}</TBody>
        </Table>
      ) : (
        <Empty title={term || show !== "active" ? "No matching services" : "No services yet"} description="Add your visa services, add-ons (insurance, courier, translation) and stock items with their GST rate and SLA." icon={<Package className="size-6" />} />
      )}
    </>
  );
}
