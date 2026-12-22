import { ExternalLink, Link2, MessageCircle } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { issueClientLink, revokeClientLink, sendClientLink } from "@/lib/crm/actions/client-links";
import { clientProfileMessage, clientProfileUrl, completedSections, displayValue, PROFILE_SECTIONS, whatsappShareUrl, type ProfileData } from "@/lib/crm/client-profile";
import { istToday } from "@/lib/crm/dates";
import { fmtDate, fmtDateTime } from "@/lib/crm/format";
import { env } from "@/lib/env";
import { CopyButton } from "./billing";
import { Empty, KV, Panel, StatusPill } from "./blocks";
import { ActionButton, ConfirmButton } from "./interactive";

export type ClientProfileRow = {
  token: string; status: "active" | "submitted" | "revoked"; expires_at: string; data: ProfileData; declaration: { name: string; accepted_at: string } | null;
  first_opened_at: string | null; last_saved_at: string | null; submitted_at: string | null;
};

/** Customer page → "Client profile": the private link and whatever the client has filled in. */
export function ClientProfilePanel({ customer, profile, company, canManage, canSend, now }: {
  customer: { id: string; full_name: string; mobile: string | null; whatsapp: string | null };
  profile: ClientProfileRow | null; company: string; canManage: boolean; canSend: boolean; now: number;
}) {
  const fields = { customer_id: customer.id };
  if (!profile) {
    return (
      <Panel>
        <Empty icon={<Link2 className="size-6" />} title="No client link yet"
          description="Create a private link for this client. They fill in their profile and upload their documents, and it all appears here."
          action={canManage ? <ActionButton action={issueClientLink} fields={{ ...fields, mode: "create" }} variant="primary">Create client link</ActionButton> : undefined} />
      </Panel>
    );
  }

  const expired = profile.status !== "revoked" && new Date(profile.expires_at).getTime() < now;
  const usable = !expired && profile.status !== "revoked";
  const url = clientProfileUrl(env.siteUrl, profile.token);
  const phone = customer.whatsapp || customer.mobile;
  const today = istToday();
  const done = completedSections(profile.data, today);
  const passportExpiry = profile.data.passport?.expiry_date;
  // Most countries want six months left on the passport.
  const sixMonths = new Date(now + 183 * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      <Panel title="Client link" description="Anyone with this link can fill in the profile, so share it only with the client."
        action={<StatusPill status={expired ? "expired" : profile.status} label={!expired && profile.status === "active" ? "Waiting for client" : undefined} />}>
        {usable && canManage && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 basis-60 truncate rounded-lg bg-canvas px-3 py-2 text-xs">{url}</code>
            <CopyButton text={url} />
            <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "sm")}><ExternalLink className="size-4" />Open</a>
            {phone && <a href={whatsappShareUrl(phone, clientProfileMessage(customer.full_name, company, url))} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "sm")}><MessageCircle className="size-4" />Share on WhatsApp</a>}
            {canSend && phone && <ActionButton action={sendClientLink} fields={fields}>Send from company number</ActionButton>}
          </div>
        )}
        <KV cols={4} items={[
          { label: "Opened", value: profile.first_opened_at ? fmtDateTime(profile.first_opened_at) : "Not yet" },
          { label: "Sections complete", value: `${done.length} of ${PROFILE_SECTIONS.length}` },
          { label: "Submitted", value: profile.submitted_at ? fmtDateTime(profile.submitted_at) : "Not yet" },
          { label: profile.status === "revoked" ? "Turned off" : expired ? "Expired" : "Valid until", value: profile.status === "revoked" ? "Yes" : fmtDate(profile.expires_at) },
        ]} />
        {canManage && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            {(profile.status !== "active" || expired) && <ActionButton action={issueClientLink} fields={{ ...fields, mode: "reopen" }} variant="primary">{profile.status === "submitted" ? "Let the client edit again" : "Turn on again for 30 days"}</ActionButton>}
            <ConfirmButton action={issueClientLink} fields={{ ...fields, mode: "replace" }} title="Create a new link?" message="The old link stops working straight away. The client's saved answers and documents are kept." confirmLabel="Create new link" variant="primary" triggerVariant="secondary">New link</ConfirmButton>
            {profile.status !== "revoked" && <ConfirmButton action={revokeClientLink} fields={fields} title="Turn off this link?" message="The client can no longer open it. Saved answers and documents are kept, and you can turn it on again." confirmLabel="Turn off">Turn off</ConfirmButton>}
          </div>
        )}
      </Panel>

      {passportExpiry && passportExpiry < sixMonths && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Passport {passportExpiry < today ? "expired" : "expires"} on {fmtDate(passportExpiry)}. {passportExpiry < today ? "The client needs a new one." : "That is less than six months away; many countries won't accept it."}
        </p>
      )}

      {PROFILE_SECTIONS.filter((s) => profile.data[s.key]).map((s) => (
        <Panel key={s.key} title={s.title}>
          <KV items={s.fields.map((f) => {
            const value = displayValue(f, profile.data[s.key][f.name]);
            return { label: f.label, value: value && (f.type === "date" ? fmtDate(value) : <span className="whitespace-pre-line">{value}</span>) };
          })} />
        </Panel>
      ))}
      {profile.declaration && <p className="text-xs text-muted">Declaration accepted by {profile.declaration.name} on {fmtDateTime(profile.declaration.accepted_at)}. Files the client uploaded are in the Documents tab.</p>}
    </div>
  );
}
