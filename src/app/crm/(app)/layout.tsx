import { CrmShell } from "@/components/crm/shell";
import { can, requireCrm } from "@/lib/crm/auth";
import { todayBounds } from "@/lib/crm/dates";
import { createClient } from "@/lib/supabase/server";

export default async function CrmAppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireCrm();
  const supabase = await createClient();
  const [{ count }, intake, consultations] = await Promise.all([
    supabase
      .from("crm_follow_ups")
      .select("id", { count: "exact", head: true })
      .eq("assigned_to", viewer.id)
      .eq("status", "pending")
      .lt("due_at", todayBounds().end.toISOString()),
    // Website submissions that didn't reach the CRM (Change Brief §5 "CRM rule").
    can(viewer, "leads.create")
      ? supabase.from("lead_intake_failures").select("id", { count: "exact", head: true }).is("resolved_at", null)
      : Promise.resolve({ count: 0 }),
    // Bookings nobody has confirmed yet.
    can(viewer, "leads.view")
      ? supabase.from("consultations").select("id", { count: "exact", head: true }).eq("status", "requested")
      : Promise.resolve({ count: 0 }),
  ]);
  return <CrmShell viewer={viewer} counts={{ followUps: count ?? 0, intakeFailures: intake.count ?? 0, consultations: consultations.count ?? 0 }}>{children}</CrmShell>;
}
