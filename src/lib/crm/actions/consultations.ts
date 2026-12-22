"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrorsFrom, type FormState } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import { crmAudit, crmAuthorize, dbErrorMessage, DENIED, INVALID } from "../auth";
import { istDateTime } from "../dates";
import { formValues, optDate, optTime } from "../schemas";

export async function updateCrmConsultation(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await crmAuthorize("leads.edit");
  if (!viewer) return DENIED;
  const parsed = z
    .object({ id: z.uuid(), status: z.enum(["requested", "confirmed", "completed", "cancelled", "no_show"]), date: optDate, time: optTime })
    .safeParse(formValues(formData, ["id", "status", "date", "time"]));
  if (!parsed.success) return { ...INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  const { id, status, date, time } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("consultations")
    .update({ status, ...(date ? { preferred_at: istDateTime(date, time) } : {}) })
    .eq("id", id)
    .select("code, lead_id")
    .maybeSingle();
  if (error) return { status: "error", message: dbErrorMessage(error) };
  if (!data) return DENIED;
  await crmAudit(viewer, "consultation.updated", "leads", data.lead_id, { consultation: data.code, status, date, time });
  revalidatePath("/crm", "layout");
  return { status: "success", message: `${data.code} updated.` };
}
