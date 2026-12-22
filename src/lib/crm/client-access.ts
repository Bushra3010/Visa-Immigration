import "server-only";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { CLIENT_TOKEN_RE, type ProfileData } from "./client-profile";

export type ClientAccess = {
  id: string; customer_id: string; status: "active" | "submitted" | "revoked"; expires_at: string; data: ProfileData;
  first_opened_at: string | null; submitted_at: string | null; created_by: string | null; expired: boolean;
  customer: { id: string; code: string; full_name: string; lead_id: string; consultant_id: string | null; email: string | null; mobile: string | null; whatsapp: string | null; address: string | null };
};

/** Resolves a /client/<token> link. The token is the only credential, so callers must check status and `expired`. */
export async function clientAccess(token: unknown): Promise<ClientAccess | null> {
  if (typeof token !== "string" || !CLIENT_TOKEN_RE.test(token) || !isSupabaseAdminConfigured()) return null;
  const { data, error } = await createAdminClient()
    .from("crm_client_profiles")
    .select("id, customer_id, status, expires_at, data, first_opened_at, submitted_at, created_by, customer:crm_customers(id, code, full_name, lead_id, consultant_id, email, mobile, whatsapp, address)")
    .eq("token", token)
    .maybeSingle();
  if (error) console.error("Client profile lookup failed", error);
  if (!data?.customer) return null;
  return { ...(data as unknown as Omit<ClientAccess, "expired">), expired: new Date(data.expires_at).getTime() < Date.now() };
}

/** Files the client sent through the link (staff uploads always carry uploaded_by). */
export async function clientDocuments(customerId: string) {
  const { data } = await createAdminClient()
    .from("crm_documents")
    .select("id, doc_type, file_name, size_bytes, status, remarks, created_at")
    .eq("customer_id", customerId)
    .is("uploaded_by", null)
    .order("created_at");
  return data ?? [];
}
