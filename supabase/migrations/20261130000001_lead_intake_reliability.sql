-- =====================================================================
-- Lead intake reliability (Change Brief §4, §5 "CRM rule", §6)
--
--  * leads.source_page / leads.utm  — which page and campaign a website
--    enquiry came from (source attribution in the CRM).
--  * lead_intake_failures           — every website submission that could
--    not be written to public.leads is kept here with its full payload and
--    the error, and shown to CRM administrators as an alert until resolved.
--    No silent lead loss.
--  * testimonials.consent_obtained  — only testimonials with recorded client
--    permission are shown on the public site.
-- =====================================================================

alter table public.leads
  add column if not exists source_page text,
  add column if not exists utm jsonb not null default '{}';

create sequence if not exists public.lead_intake_failure_seq;

create table if not exists public.lead_intake_failures (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('LQ-' || lpad(nextval('public.lead_intake_failure_seq')::text, 6, '0')),
  form text not null,                    -- eligibility_form, consultation, enquiry
  full_name text,
  email text,
  mobile text,
  source_page text,
  payload jsonb not null default '{}',   -- the validated submission, as received
  error text,
  attempts int not null default 1,
  resolved_at timestamptz,
  resolved_by uuid references public.profiles (id) on delete set null,
  resolved_lead_id uuid references public.leads (id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default now()
);
create index if not exists lead_intake_failures_open_idx on public.lead_intake_failures (created_at desc) where resolved_at is null;

alter table public.lead_intake_failures enable row level security;

-- Inserts come from the server (service role). CRM users who can create leads
-- see and resolve the queue; nobody else can read it.
-- Drop-then-create so the migration can be re-run safely.
drop policy if exists lead_intake_failures_crm_read on public.lead_intake_failures;
drop policy if exists lead_intake_failures_crm_resolve on public.lead_intake_failures;
create policy lead_intake_failures_crm_read on public.lead_intake_failures for select
  using (public.crm_can('leads.create') or public.has_role(array['super_admin', 'immigration_admin']::public.app_role[]));
create policy lead_intake_failures_crm_resolve on public.lead_intake_failures for update
  using (public.crm_can('leads.create') or public.has_role(array['super_admin', 'immigration_admin']::public.app_role[]));

grant select, update on public.lead_intake_failures to authenticated;
grant all on public.lead_intake_failures to service_role;
grant usage, select on sequence public.lead_intake_failure_seq to service_role;

alter table public.testimonials
  add column if not exists consent_obtained boolean not null default false,
  add column if not exists consent_recorded_at timestamptz;
