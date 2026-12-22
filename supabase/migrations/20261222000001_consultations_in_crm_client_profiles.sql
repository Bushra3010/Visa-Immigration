-- =====================================================================
-- 1. Consultation bookings in the CRM
--    Bookings were saved to public.consultations but only /admin could read
--    them, and a repeat booking from a known email updated the old lead
--    without moving it up the list. CRM staff can now read and update the
--    bookings of leads they can see, and leads.last_enquiry_at records the
--    latest website submission so the lead returns to the top.
-- 2. Client profile links
--    crm_client_profiles: one private link per customer (/client/<token>)
--    where the client fills in their details and uploads documents.
--
-- Safe to re-run.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Consultations
-- ---------------------------------------------------------------------
create index if not exists consultations_lead_idx on public.consultations (lead_id);
create index if not exists consultations_status_idx on public.consultations (status, created_at desc);

drop policy if exists consultations_crm_read on public.consultations;
drop policy if exists consultations_crm_update on public.consultations;
create policy consultations_crm_read on public.consultations for select using (
  public.crm_can('leads.view') and (public.crm_in_scope(counsellor_id) or (lead_id is not null and public.crm_lead_visible(lead_id)))
);
create policy consultations_crm_update on public.consultations for update
  using (public.crm_can('leads.edit') and (public.crm_in_scope(counsellor_id) or (lead_id is not null and public.crm_lead_visible(lead_id))))
  with check (public.crm_can('leads.edit'));

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'leads' and column_name = 'last_enquiry_at'
  ) then
    alter table public.leads add column last_enquiry_at timestamptz;
    -- Backfill without firing the history / updated_at triggers.
    alter table public.leads disable trigger user;
    update public.leads l set last_enquiry_at = greatest(
      l.created_at,
      (select max(c.created_at) from public.consultations c where c.lead_id = l.id),
      (select max(a.created_at) from public.lead_activities a where a.lead_id = l.id and a.kind = 'website_submission')
    );
    alter table public.leads enable trigger user;
    alter table public.leads alter column last_enquiry_at set default now();
    alter table public.leads alter column last_enquiry_at set not null;
  end if;
end $$;
create index if not exists leads_last_enquiry_idx on public.leads (last_enquiry_at desc);

create or replace function public.crm_touch_lead_enquiry()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.lead_id is not null then
    update public.leads set last_enquiry_at = now() where id = new.lead_id;
  end if;
  return null;
end $$;
revoke execute on function public.crm_touch_lead_enquiry() from public, anon, authenticated;

drop trigger if exists consultations_touch_lead on public.consultations;
create trigger consultations_touch_lead after insert on public.consultations
  for each row execute function public.crm_touch_lead_enquiry();
drop trigger if exists lead_activities_touch_lead on public.lead_activities;
create trigger lead_activities_touch_lead after insert on public.lead_activities
  for each row when (new.kind = 'website_submission') execute function public.crm_touch_lead_enquiry();

-- ---------------------------------------------------------------------
-- 2. Client profile links
-- ---------------------------------------------------------------------
create table if not exists public.crm_client_profiles (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references public.crm_customers (id) on delete cascade,
  token text not null unique check (token ~ '^[0-9a-f]{64}$'),
  status text not null default 'active' check (status in ('active', 'submitted', 'revoked')),
  expires_at timestamptz not null default now() + interval '30 days',
  data jsonb not null default '{}',              -- { section: { field: value } }
  declaration jsonb,                             -- { name, accepted_at }
  first_opened_at timestamptz,
  last_saved_at timestamptz,
  submitted_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists crm_client_profiles_updated_at on public.crm_client_profiles;
create trigger crm_client_profiles_updated_at before update on public.crm_client_profiles
  for each row execute function public.set_updated_at();

alter table public.crm_client_profiles enable row level security;

-- Holds passport and family details, so customers.view alone (e.g. accounts)
-- is not enough. The client's own page uses the service role after checking
-- the token; nobody else can reach these rows.
drop policy if exists crm_client_profiles_read on public.crm_client_profiles;
drop policy if exists crm_client_profiles_insert on public.crm_client_profiles;
drop policy if exists crm_client_profiles_update on public.crm_client_profiles;
create policy crm_client_profiles_read on public.crm_client_profiles for select using (
  public.crm_can('customers.view') and (public.crm_can('documents.view') or public.crm_can('customers.edit'))
  and public.crm_customer_visible(customer_id)
);
create policy crm_client_profiles_insert on public.crm_client_profiles for insert with check (
  (public.crm_can('customers.edit') or public.crm_can('customers.create')) and public.crm_customer_visible(customer_id)
);
create policy crm_client_profiles_update on public.crm_client_profiles for update
  using ((public.crm_can('customers.edit') or public.crm_can('customers.create')) and public.crm_customer_visible(customer_id))
  with check ((public.crm_can('customers.edit') or public.crm_can('customers.create')) and public.crm_customer_visible(customer_id));

revoke all on public.crm_client_profiles from anon;
grant select, insert, update on public.crm_client_profiles to authenticated;
grant all on public.crm_client_profiles to service_role;
