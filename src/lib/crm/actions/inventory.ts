"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrorsFrom, type FormState } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import { crmAudit, crmAuthorize, dbErrorMessage, DENIED, diff, FAILED, INVALID } from "../auth";
import { GST_RATES } from "../billing";
import { formValues, money, nullify, optText, reqText } from "../schemas";

const KEYS = ["name", "category", "description", "sac_code", "unit_price", "gst_rate", "sla_days", "stock_qty", "low_stock_at"];
const schema = z.object({
  name: reqText("Service / item name", 120),
  category: optText(60),
  description: optText(1000),
  sac_code: z.string().trim().regex(/^[0-9]{4,8}$/, "Use a 4–8 digit SAC / HSN code").optional(),
  unit_price: money,
  gst_rate: z.coerce.number().refine((n) => (GST_RATES as readonly number[]).includes(n), "Choose a GST rate"),
  sla_days: z.coerce.number().int("Whole days only").min(0).max(3650).optional(),
  stock_qty: z.coerce.number().int("Whole numbers only").min(0).max(1_000_000).optional(),
  low_stock_at: z.coerce.number().int().min(0).max(1_000_000).optional(),
});

export async function saveService(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = formData.get("id");
  const editing = typeof id === "string" && id.length > 0;
  const viewer = await crmAuthorize(editing ? "inventory.edit" : "inventory.create");
  if (!viewer) return DENIED;
  if (editing && !z.uuid().safeParse(id).success) return FAILED;
  const parsed = schema.safeParse(formValues(formData, KEYS));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const trackStock = formData.get("track_stock") === "on";
  const row = {
    ...nullify(parsed.data),
    stock_qty: trackStock ? parsed.data.stock_qty ?? 0 : 0,
    low_stock_at: trackStock ? parsed.data.low_stock_at ?? null : null,
    track_stock: trackStock,
    is_active: editing ? formData.get("is_active") === "on" : true,
  };
  const supabase = await createClient();
  if (editing) {
    const { data: before } = await supabase.from("crm_services").select("*").eq("id", id).maybeSingle();
    if (!before) return DENIED;
    const { error } = await supabase.from("crm_services").update(row).eq("id", id);
    if (error) return { status: "error", message: dbErrorMessage(error) };
    await crmAudit(viewer, "service.updated", "inventory", id as string, diff(before, row));
  } else {
    const { data, error } = await supabase.from("crm_services").insert({ ...row, created_by: viewer.id }).select("id, code").single();
    if (error || !data) return { status: "error", message: dbErrorMessage(error) };
    await crmAudit(viewer, "service.created", "inventory", data.id, row);
  }
  revalidatePath("/crm/inventory");
  return { status: "success", message: editing ? "Service updated." : "Service added to the catalogue." };
}

export async function adjustStock(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("inventory.edit");
  if (!viewer) return DENIED;
  const parsed = z.object({ id: z.uuid(), change: z.coerce.number().int("Whole numbers only").refine((n) => n !== 0, "Enter a quantity").refine((n) => Math.abs(n) <= 1_000_000), note: optText(200) })
    .safeParse(formValues(formData, ["id", "change", "note"]));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const supabase = await createClient();
  const { data: s } = await supabase.from("crm_services").select("id, name, stock_qty, track_stock").eq("id", parsed.data.id).maybeSingle();
  if (!s || !s.track_stock) return DENIED;
  const next = s.stock_qty + parsed.data.change;
  if (next < 0) return { status: "error", fieldErrors: { change: `Only ${s.stock_qty} in stock` } };
  const { error } = await supabase.from("crm_services").update({ stock_qty: next }).eq("id", s.id).eq("stock_qty", s.stock_qty);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, "service.stock_adjusted", "inventory", s.id, { from: s.stock_qty, to: next, note: parsed.data.note ?? null });
  revalidatePath("/crm/inventory");
  return { status: "success", message: `Stock for ${s.name} is now ${next}.` };
}

export async function deleteService(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("inventory.delete");
  if (!viewer) return DENIED;
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return FAILED;
  const supabase = await createClient();
  const { data: s } = await supabase.from("crm_services").select("id, code, name").eq("id", id.data).maybeSingle();
  if (!s) return DENIED;
  const { count } = await supabase.from("crm_customer_items").select("id", { count: "exact", head: true }).eq("service_id", id.data);
  // Sold services are kept (line items reference them); hide them instead.
  const { error } = count
    ? await supabase.from("crm_services").update({ is_active: false }).eq("id", id.data)
    : await supabase.from("crm_services").delete().eq("id", id.data);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  await crmAudit(viewer, count ? "service.deactivated" : "service.deleted", "inventory", id.data, { code: s.code, name: s.name });
  revalidatePath("/crm/inventory");
  return { status: "success", message: count ? `${s.name} has been sold before, so it was deactivated instead of deleted.` : `${s.name} deleted.` };
}
