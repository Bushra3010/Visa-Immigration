-- SEO landing pages (brief of 18 Dec 2026, §10): CRM options for the lead
-- pipelines and source written by submitLandingLead. Leads are routed by
-- leads.visa_type against counsellors.visa_categories, so add "corporate" and
-- "evisa" to the relevant counsellors' specialisations after applying this.

insert into public.crm_options (kind, key, label, sort_order, color) values
  ('lead_source', 'landing_page', 'Website – Service Landing Page', 5, null),
  ('visa_category', 'corporate', 'Corporate Immigration / ICT', 12, null),
  ('visa_category', 'evisa', 'E-Visa / Travel Authorisation', 13, null)
on conflict do nothing;
