import { after } from "next/server";
import { CheckCircle2 } from "lucide-react";
import { ClientDocuments, ClientWizard } from "@/components/client/profile-form";
import { Notice } from "@/components/ui/primitives";
import { clientAccess, clientDocuments } from "@/lib/crm/client-access";
import { completedSections, REQUIRED_DOCUMENTS, STAFF_DOCUMENTS } from "@/lib/crm/client-profile";
import { getCrmConfig } from "@/lib/crm/config";
import { istToday } from "@/lib/crm/dates";
import { fmtDate } from "@/lib/crm/format";
import { site } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

/** Public page behind a client profile link. The 64-hex token is the only credential. */
export default async function ClientPage({ params }: PageProps<"/client/[token]">) {
  const { token } = await params;
  const access = await clientAccess(token);
  if (!access || access.expired || access.status === "revoked") {
    return (
      <Notice tone="warning">
        <b className="block text-base">This link isn&apos;t active</b>
        It may have expired or been replaced by a newer one. Please ask your consultant for a new link, or call {site.contact.phone}. Anything you already saved is safe.
      </Notice>
    );
  }
  if (!access.first_opened_at) {
    after(async () => {
      await createAdminClient().from("crm_client_profiles").update({ first_opened_at: new Date().toISOString() }).eq("id", access.id).is("first_opened_at", null);
    });
  }

  const [config, docs] = await Promise.all([getCrmConfig(), clientDocuments(access.customer_id)]);
  const docTypes = config.options.document_type
    .filter((o) => o.is_active && !STAFF_DOCUMENTS.includes(o.key))
    .map((o) => ({ key: o.key, label: o.label, required: REQUIRED_DOCUMENTS.includes(o.key) }));
  const files = docs.map((d) => ({ id: d.id, doc_type: d.doc_type, file_name: d.file_name, size_bytes: d.size_bytes, status: d.status, remarks: d.status === "rejected" ? d.remarks : null }));

  if (access.status === "submitted") {
    return (
      <div className="space-y-6">
        <Notice tone="success">
          <span className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-5 shrink-0" /><span><b className="block text-base">Thank you, your profile is submitted</b>Received on {fmtDate(access.submitted_at)}. Our team will review it and contact you. To change an answer, please ask your consultant to reopen this link.</span></span>
        </Notice>
        <section className="rounded-2xl border border-line bg-white p-4 sm:p-6">
          <h1 className="text-xl font-bold">Your documents</h1>
          <p className="mt-1 text-sm text-ink-soft">You can still add documents, or replace one we couldn&apos;t accept. This link works until {fmtDate(access.expires_at)}.</p>
          <div className="mt-4"><ClientDocuments token={token} types={docTypes} files={files} canRemove={false} /></div>
        </section>
      </div>
    );
  }

  const { customer } = access;
  // Suggest what we already hold; the client confirms it by saving.
  const initial = {
    ...access.data,
    personal: access.data.personal ?? { full_name: customer.full_name },
    contact: access.data.contact ?? { mobile: customer.mobile ?? "", whatsapp: customer.whatsapp ?? "", email: customer.email ?? "" },
  };
  return (
    <>
      <h1 className="text-2xl font-bold">Hello {customer.full_name.split(" ")[0]}, complete your visa profile</h1>
      <p className="mt-1 text-sm text-ink-soft">Reference {customer.code}. Each step is saved when you press Save, so you can come back to this link any time until {fmtDate(access.expires_at)}.</p>
      <ClientWizard token={token} data={initial} done={completedSections(access.data, istToday())} types={docTypes} files={files} />
    </>
  );
}
