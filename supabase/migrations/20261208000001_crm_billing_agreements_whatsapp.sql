-- =====================================================================
-- CRM: GST & reference numbers, services/inventory with GST, payment plans
-- (installments), service agreements with SLA, online payment links and
-- WhatsApp (Baileys gateway) messages.
--
-- New permission modules: inventory.* (service catalogue / stock) and
-- whatsapp.* (view chats, send, connect the WhatsApp device).
-- Agreements use customers.*, payment plans and payment links use payments.*.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Customers: GSTIN, reference number, SLA due date
-- ---------------------------------------------------------------------
alter table public.crm_customers
  add column if not exists reference_no text check (reference_no is null or length(reference_no) <= 80),
  add column if not exists gstin text check (gstin is null or gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  add column if not exists billing_name text check (billing_name is null or length(billing_name) <= 160),
  add column if not exists sla_due_date date;
create index if not exists crm_customers_reference_idx on public.crm_customers (lower(reference_no));

-- ---------------------------------------------------------------------
-- Services & inventory (catalogue with price, GST and SLA)
-- ---------------------------------------------------------------------
create sequence if not exists public.crm_service_code_seq;
create table public.crm_services (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('SRV-' || lpad(nextval('public.crm_service_code_seq')::text, 4, '0')),
  name text not null check (length(name) between 1 and 120),
  category text check (category is null or length(category) <= 60),
  description text check (description is null or length(description) <= 1000),
  sac_code text check (sac_code is null or sac_code ~ '^[0-9]{4,8}$'),
  unit_price numeric(12, 2) not null default 0 check (unit_price >= 0),
  gst_rate numeric(5, 2) not null default 18 check (gst_rate in (0, 5, 12, 18, 28)),
  sla_days int check (sla_days is null or sla_days between 0 and 3650),
  track_stock boolean not null default false,
  stock_qty int not null default 0,
  low_stock_at int check (low_stock_at is null or low_stock_at >= 0),
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index crm_services_active_idx on public.crm_services (is_active, name);
create trigger crm_services_updated_at before update on public.crm_services for each row execute function public.set_updated_at();

-- Line items sold to a customer. Prices are GST-exclusive; the customer's
-- package amount is the sum of the line totals (incl. GST).
create table public.crm_customer_items (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.crm_customers (id) on delete cascade,
  service_id uuid references public.crm_services (id) on delete set null,
  description text not null check (length(description) between 1 and 200),
  sac_code text,
  quantity numeric(10, 2) not null default 1 check (quantity > 0 and quantity <= 10000),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  discount numeric(12, 2) not null default 0 check (discount >= 0),
  gst_rate numeric(5, 2) not null default 0 check (gst_rate >= 0 and gst_rate <= 28),
  sla_days int check (sla_days is null or sla_days between 0 and 3650),
  taxable_amount numeric(12, 2) generated always as (round(quantity * unit_price - discount, 2)) stored,
  tax_amount numeric(12, 2) generated always as (round((quantity * unit_price - discount) * gst_rate / 100, 2)) stored,
  total numeric(12, 2) generated always as (round(quantity * unit_price - discount, 2) + round((quantity * unit_price - discount) * gst_rate / 100, 2)) stored,
  sort_order int not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (discount <= quantity * unit_price)
);
create index crm_customer_items_customer_idx on public.crm_customer_items (customer_id, sort_order);
create index crm_customer_items_service_idx on public.crm_customer_items (service_id);

-- Stock follows items of stock-tracked services (sold quantity rounded up).
create or replace function public.crm_customer_items_stock()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_available int;
begin
  if tg_op in ('UPDATE', 'DELETE') and old.service_id is not null then
    update public.crm_services set stock_qty = stock_qty + ceil(old.quantity)::int where id = old.service_id and track_stock;
  end if;
  if tg_op in ('INSERT', 'UPDATE') and new.service_id is not null then
    select stock_qty into v_available from public.crm_services where id = new.service_id and track_stock for update;
    if found then
      if v_available < ceil(new.quantity)::int then
        raise exception 'Only % in stock for this item', v_available using errcode = 'P0001';
      end if;
      update public.crm_services set stock_qty = stock_qty - ceil(new.quantity)::int where id = new.service_id;
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger crm_customer_items_stock before insert or update of quantity, service_id or delete on public.crm_customer_items
  for each row execute function public.crm_customer_items_stock();

-- Package amount and SLA due date follow the line items.
create or replace function public.crm_customer_items_sync()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_customer uuid := coalesce(new.customer_id, old.customer_id);
begin
  update public.crm_customers c set
    package_amount = coalesce((select sum(i.total) from public.crm_customer_items i where i.customer_id = c.id), 0),
    sla_due_date = (select (c.converted_at at time zone 'Asia/Kolkata')::date + max(i.sla_days) from public.crm_customer_items i where i.customer_id = c.id)
  where c.id = v_customer;
  return null;
end $$;
create trigger crm_customer_items_sync after insert or update or delete on public.crm_customer_items
  for each row execute function public.crm_customer_items_sync();

-- ---------------------------------------------------------------------
-- Payment plan: installments due from the customer
-- ---------------------------------------------------------------------
create table public.crm_payment_installments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.crm_customers (id) on delete cascade,
  label text not null check (length(label) between 1 and 80),
  due_date date,
  amount numeric(12, 2) not null check (amount > 0),
  sort_order int not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index crm_payment_installments_customer_idx on public.crm_payment_installments (customer_id, sort_order);
create trigger crm_payment_installments_updated_at before update on public.crm_payment_installments for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Service agreements (snapshot of services, fees, plan, SLA and terms)
-- ---------------------------------------------------------------------
create sequence if not exists public.crm_agreement_code_seq;
create table public.crm_agreements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('AGR-' || lpad(nextval('public.crm_agreement_code_seq')::text, 6, '0')),
  customer_id uuid not null references public.crm_customers (id) on delete restrict,
  status text not null default 'draft' check (status in ('draft', 'sent', 'signed', 'cancelled')),
  snapshot jsonb not null,
  total_amount numeric(12, 2) not null default 0,
  sla_days int,
  sla_due_date date,
  generated_by uuid references public.profiles (id) on delete set null,
  sent_at timestamptz,
  signed_at timestamptz,
  signed_by_name text check (signed_by_name is null or length(signed_by_name) <= 120),
  cancelled_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index crm_agreements_customer_idx on public.crm_agreements (customer_id, created_at desc);
create trigger crm_agreements_updated_at before update on public.crm_agreements for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Online payment links (gateway-hosted checkout; paid links create receipts)
-- ---------------------------------------------------------------------
create sequence if not exists public.crm_payment_link_seq;
create table public.crm_payment_links (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('PAY-' || lpad(nextval('public.crm_payment_link_seq')::text, 6, '0')),
  token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  customer_id uuid not null references public.crm_customers (id) on delete cascade,
  installment_id uuid references public.crm_payment_installments (id) on delete set null,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'INR',
  purpose text check (purpose is null or length(purpose) <= 200),
  status text not null default 'active' check (status in ('active', 'paid', 'cancelled', 'expired', 'failed')),
  gateway text not null,
  gateway_ref text,
  gateway_url text,
  payment_id uuid references public.crm_payments (id) on delete set null,
  expires_at timestamptz,
  paid_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index crm_payment_links_customer_idx on public.crm_payment_links (customer_id, created_at desc);
create unique index crm_payment_links_gateway_ref_idx on public.crm_payment_links (gateway, gateway_ref) where gateway_ref is not null;
create trigger crm_payment_links_updated_at before update on public.crm_payment_links for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- WhatsApp messages (sent/received through the Baileys gateway)
-- ---------------------------------------------------------------------
create table public.crm_whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  wa_id text unique,
  direction text not null check (direction in ('in', 'out')),
  phone text not null check (phone ~ '^[0-9]{6,15}$'),
  contact_name text,
  lead_id uuid references public.leads (id) on delete set null,
  customer_id uuid references public.crm_customers (id) on delete set null,
  body text,
  media_type text,
  status text not null default 'sent' check (status in ('queued', 'sent', 'delivered', 'read', 'failed', 'received')),
  error text,
  sent_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index crm_whatsapp_messages_phone_idx on public.crm_whatsapp_messages (phone, created_at desc);
create index crm_whatsapp_messages_lead_idx on public.crm_whatsapp_messages (lead_id, created_at desc);
create index crm_whatsapp_messages_customer_idx on public.crm_whatsapp_messages (customer_id, created_at desc);
create index crm_whatsapp_messages_created_idx on public.crm_whatsapp_messages (created_at desc);

-- Finds the customer / lead a phone number belongs to (last 10 digits).
create or replace function public.crm_match_phone(p_phone text)
returns table (lead_id uuid, customer_id uuid) language sql stable security definer set search_path = public as $$
  with k as (select right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10) as key)
  select
    coalesce(
      (select c.lead_id from public.crm_customers c, k
        where length(k.key) = 10 and (right(regexp_replace(coalesce(c.whatsapp, ''), '\D', '', 'g'), 10) = k.key or right(regexp_replace(coalesce(c.mobile, ''), '\D', '', 'g'), 10) = k.key)
        order by c.converted_at desc limit 1),
      (select l.id from public.leads l, k
        where length(k.key) = 10 and (right(regexp_replace(coalesce(l.whatsapp, ''), '\D', '', 'g'), 10) = k.key or right(regexp_replace(coalesce(l.mobile, ''), '\D', '', 'g'), 10) = k.key)
        order by l.created_at desc limit 1)
    ),
    (select c.id from public.crm_customers c, k
      where length(k.key) = 10 and (right(regexp_replace(coalesce(c.whatsapp, ''), '\D', '', 'g'), 10) = k.key or right(regexp_replace(coalesce(c.mobile, ''), '\D', '', 'g'), 10) = k.key)
      order by c.converted_at desc limit 1)
$$;
revoke execute on function public.crm_match_phone(text) from public, anon, authenticated;
grant execute on function public.crm_match_phone(text) to service_role;

-- ---------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------
alter table public.crm_services enable row level security;
alter table public.crm_customer_items enable row level security;
alter table public.crm_payment_installments enable row level security;
alter table public.crm_agreements enable row level security;
alter table public.crm_payment_links enable row level security;
alter table public.crm_whatsapp_messages enable row level security;

-- Catalogue: every CRM user can read it (to pick services); inventory.* manages it.
create policy crm_services_read on public.crm_services for select using (public.crm_is_member());
create policy crm_services_insert on public.crm_services for insert with check (public.crm_can('inventory.create'));
create policy crm_services_update on public.crm_services for update using (public.crm_can('inventory.edit')) with check (public.crm_can('inventory.edit'));
create policy crm_services_delete on public.crm_services for delete using (public.crm_can('inventory.delete'));

-- Line items: changing them changes the package value (financial).
create policy crm_customer_items_read on public.crm_customer_items for select
  using (public.crm_can('customers.view') and public.crm_customer_visible(customer_id));
create policy crm_customer_items_insert on public.crm_customer_items for insert
  with check (public.crm_can('customers.edit') and (public.crm_can('finance.view') or public.crm_can('payments.edit')) and public.crm_customer_visible(customer_id));
create policy crm_customer_items_update on public.crm_customer_items for update
  using (public.crm_can('customers.edit') and (public.crm_can('finance.view') or public.crm_can('payments.edit')) and public.crm_customer_visible(customer_id))
  with check (public.crm_can('customers.edit'));
create policy crm_customer_items_delete on public.crm_customer_items for delete
  using (public.crm_can('customers.edit') and (public.crm_can('finance.view') or public.crm_can('payments.edit')) and public.crm_customer_visible(customer_id));

create policy crm_payment_installments_read on public.crm_payment_installments for select
  using (public.crm_can('payments.view') and public.crm_customer_visible(customer_id));
create policy crm_payment_installments_insert on public.crm_payment_installments for insert
  with check (public.crm_can('payments.edit') and public.crm_customer_visible(customer_id));
create policy crm_payment_installments_update on public.crm_payment_installments for update
  using (public.crm_can('payments.edit') and public.crm_customer_visible(customer_id)) with check (public.crm_can('payments.edit'));
create policy crm_payment_installments_delete on public.crm_payment_installments for delete
  using (public.crm_can('payments.edit') and public.crm_customer_visible(customer_id));

create policy crm_agreements_read on public.crm_agreements for select
  using (public.crm_can('customers.view') and public.crm_customer_visible(customer_id));
create policy crm_agreements_insert on public.crm_agreements for insert
  with check (public.crm_can('customers.edit') and public.crm_customer_visible(customer_id) and generated_by = auth.uid());
create policy crm_agreements_update on public.crm_agreements for update
  using (public.crm_can('customers.edit') and public.crm_customer_visible(customer_id)) with check (public.crm_can('customers.edit'));
create policy crm_agreements_delete on public.crm_agreements for delete
  using (public.crm_can('customers.delete') and public.crm_customer_visible(customer_id));

create policy crm_payment_links_read on public.crm_payment_links for select
  using (public.crm_can('payments.view') and public.crm_customer_visible(customer_id));
create policy crm_payment_links_insert on public.crm_payment_links for insert
  with check (public.crm_can('payments.create') and public.crm_customer_visible(customer_id) and created_by = auth.uid());
create policy crm_payment_links_update on public.crm_payment_links for update
  using (public.crm_can('payments.create') and public.crm_customer_visible(customer_id)) with check (public.crm_can('payments.create'));

-- WhatsApp: written by the server (service role) only. Unmatched numbers are
-- visible to users who can see every record.
create policy crm_whatsapp_messages_read on public.crm_whatsapp_messages for select using (
  public.crm_can('whatsapp.view') and (
    (lead_id is not null and public.crm_lead_visible(lead_id))
    or (customer_id is not null and public.crm_customer_visible(customer_id))
    or public.crm_scope() = 'all'
  )
);

grant select, insert, update, delete on public.crm_services, public.crm_customer_items, public.crm_payment_installments,
  public.crm_agreements, public.crm_payment_links, public.crm_whatsapp_messages to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- ---------------------------------------------------------------------
-- Permissions, grants, options and settings
-- ---------------------------------------------------------------------
insert into public.crm_permissions (key, module, action, label, sort_order)
select m.key || '.' || a.action, m.key, a.action, initcap(a.action) || ' ' || m.label, m.ord * 10 + a.ord
from (values ('inventory', 'Services & Inventory', 13), ('whatsapp', 'WhatsApp', 14)) as m(key, label, ord)
cross join (values ('view', 1), ('create', 2), ('edit', 3), ('delete', 4), ('export', 5), ('approve', 6), ('assign', 7)) as a(action, ord)
on conflict (key) do nothing;

with grants(role_key, perms) as (values
  ('admin', array['inventory.view','inventory.create','inventory.edit','inventory.delete','inventory.export','whatsapp.view','whatsapp.create','whatsapp.edit']),
  ('manager', array['inventory.view','whatsapp.view','whatsapp.create']),
  ('visa_consultant', array['inventory.view','whatsapp.view','whatsapp.create']),
  ('sales_executive', array['inventory.view','whatsapp.view','whatsapp.create']),
  ('documentation_executive', array['whatsapp.view','whatsapp.create']),
  ('accounts_executive', array['inventory.view','inventory.create','inventory.edit','inventory.export','whatsapp.view','whatsapp.create'])
)
insert into public.crm_role_permissions (role_id, permission)
select r.id, p from grants g
join public.crm_roles r on r.key = g.role_key
cross join lateral unnest(g.perms) as p
on conflict do nothing;

insert into public.crm_settings (key, value) values
  ('agreement', jsonb_build_object(
    'title', 'Visa Consultancy Service Agreement',
    'sla_note', 'Service timelines start once all documents listed by the consultant are received complete. Embassy / consulate processing time is outside our control and is not part of the service timeline.',
    'terms', E'1. Scope. {{company}} will provide the consultancy services listed in this agreement for the client''s {{visa}} application to {{country}}.\n2. Fees. The client agrees to pay the total fee of {{total}} as per the payment plan in this agreement. Government, embassy, VFS, biometric and courier fees are payable separately unless listed above.\n3. Service timeline (SLA). The services will be completed within the timelines stated above, counted from the date all required documents are received.\n4. Client responsibilities. The client will provide true, complete and genuine documents and information on time. Delays in documents extend the timeline accordingly.\n5. No guarantee of visa. The decision to grant a visa rests solely with the embassy / consulate / immigration authority. Fees are for consultancy and processing services and are not linked to the outcome.\n6. Refunds. Fees once paid are non-refundable after work on the file has started, except where {{company}} is unable to provide the agreed services.\n7. Confidentiality. Personal data and documents are used only for the client''s application and kept confidential.\n8. Jurisdiction. This agreement is governed by the laws of India; courts at New Delhi have exclusive jurisdiction.'
  )),
  ('gst', jsonb_build_object('enabled', true, 'default_rate', 18, 'default_sac', '998599'))
on conflict (key) do nothing;
