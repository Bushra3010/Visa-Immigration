# Visa, Immigration & Travel Booking Platform

Next.js 16 (App Router) + Supabase implementation of the platform described in
`Visa-Immigration-Travel-Platform-PRD.md`: an immigration consultancy funnel
(eligibility → lead → counsellor → documents → application) combined with a
supplier-agnostic flight + hotel booking engine, customer dashboard and role-based
Admin Panel.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in Supabase keys (see below)
npm run dev                  # http://localhost:3000
```

Without Supabase keys the public site, eligibility/consultation forms (not
persisted — you'll see a "development mode" notice) and flight/hotel **search**
all work against the sandbox supplier. Login, dashboards, booking and the Admin
Panel need Supabase.

### Supabase setup

1. Create a Supabase project (or run `supabase start` locally with the Supabase CLI).
2. Apply `supabase/migrations/*.sql` in order, then `supabase/seed.sql`
   (`supabase db push` / `supabase db reset`, or paste into the SQL editor).
3. Put the project URL, anon key and service-role key into `.env.local`.
4. Auth → URL configuration: set Site URL to `NEXT_PUBLIC_SITE_URL` and add
   `<site>/auth/confirm` as a redirect URL.
5. Register an account on the site, then promote it in the SQL editor:
   `update profiles set role = 'super_admin' where email = 'you@example.com';`
   Further staff are promoted from **Admin → Users**.

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route type generation + `tsc` |
| `npm test` | Vitest unit tests (markup engine, eligibility scoring, upload validation, travel validation, sandbox suppliers) |

## Architecture

```
src/
  app/(site)/        Public website — static/SSG where possible for SEO (§5, §6.1–6.4, §11)
  app/(auth)/        Register, login, forgot/reset password (§10)
  app/dashboard/     Customer dashboard (§6.9, §6.10)
  app/admin/         Admin Panel, sections filtered by role (§8, §9)
  app/checkout/      Payment step
  app/api/           Route handlers: travel search/revalidation, places, CSV reports
  lib/travel/        Supplier abstraction (§12.2): types.ts contracts, providers/, registry.ts,
                     markup.ts (pure pricing engine), service.ts (integration layer)
  lib/payments/      Payment gateway abstraction (§8.7)
  lib/bookings/      Booking start, fulfilment after payment, cancellation (§7, §8.8)
  lib/leads/         Eligibility/consultation/enquiry validation, scoring, server actions
  lib/admin/         Admin mutations (all permission-checked + audited)
  lib/notifications/ Email/WhatsApp/in-app dispatch abstraction (§8.9)
  lib/content/       Placeholder country / visa content (moves to CMS tables later)
supabase/migrations  Schema, RLS policies, storage bucket, auto-assignment trigger
```

**Security model (§9, §12.3)**

- Row-Level Security on every table mirrors the role matrix; staff pages read and write
  through the user's RLS-bound client so the database enforces scoping (e.g. counsellors
  only see assigned leads). The service-role client is used only after explicit checks
  (public lead capture, booking/payment state machines, audit logs, notifications).
- Supplier, payment and service-role secrets are server-only env vars; the API Management
  screen only shows whether credentials are configured.
- Customer-facing prices never expose supplier cost or margin.
- Uploads: private bucket, per-user paths, size + magic-byte validation, short-lived signed
  URLs, access audit log.
- Rate limiting and honeypots on public forms; atomic status transitions guard against
  double payment/booking/cancellation; CSV exports are escaped against formula injection;
  security headers (HSTS, frame denial, nosniff) set globally.

**Adding a real supplier**: implement `FlightProvider` / `HotelProvider` from
`src/lib/travel/types.ts` in `src/lib/travel/providers/`, register it in `registry.ts`,
add its `supplier_configs` row, set `FLIGHT_PROVIDER` / `HOTEL_PROVIDER`, and read its
credentials from env vars inside the adapter. Nothing else changes.

## Status

### Built (foundation milestone)

- Public site: homepage with hero, CTAs, destinations, categories and travel widget;
  8 country pages, 11 visa service pages, service landing pages, immigration overview,
  About/Contact/FAQs; metadata, canonical URLs, FAQ + Service JSON-LD, sitemap, robots.
- 7-step eligibility assessment → lead with indicative score + DB-level auto-assignment
  by country / visa category / location / load; consultation booking; contact enquiries.
- Flight search (one-way, round-trip, multi-city; filters, sorting), hotel search/detail/rates,
  Flight + Hotel combined flow under one Travel Booking ID, fare/rate revalidation with
  price-change confirmation, traveller/passport validation, checkout, post-payment supplier
  booking (PNR / confirmation), supplier-driven cancellation.
- Immigration → travel handoff: "Your visa process is complete. Plan your journey" prompt,
  bookings linked to the application, counsellor-created travel requirements.
- Customer dashboard: overview, applications + timeline, documents upload/re-upload,
  consultations, bookings, payments, messages, notifications, profile.
- Admin Panel: KPI dashboard, leads (filters, assignment, follow-ups, activity log,
  convert to application), applications (status, remarks, next action, document requests,
  review), document review queue, consultations, users & roles, counsellors
  (specialisations + performance), travel bookings + search logs, API management,
  markup rules, payments, immigration/travel/financial reports with CSV export.
- CMS (Admin → Content): create / edit / delete / publish country pages, visa service pages
  and visa categories, with image uploads (public `cms-media` bucket). Public pages, nav,
  footer, forms and sitemap read the CMS tables via `src/lib/content/store.ts` (cached, expired
  on every save). The files in `src/lib/content` are the one-click import source and the
  fallback when Supabase isn't configured.

### Sandbox stand-ins (pending Phase 2 commercial decisions, PRD §17)

| Area | Current | Needed |
|---|---|---|
| Flight supplier | `mock` provider (deterministic sample data) | Contract + sandbox credentials (TBO / Amadeus / Travelport / Duffel …) |
| Hotel supplier | `mock` provider | Contract (TBO / Hotelbeds / RateHawk / Expedia Rapid …) |
| Payment gateway | `mock` with simulated success/failure buttons | Gateway choice; implement adapter + verified webhook calling `fulfilTravelBooking` |
| Email / WhatsApp | Logged and recorded as `skipped` | Provider choice; implement channel adapters |
| Site content | Placeholder copy in `src/lib/content` | Final countries, visa list, copy, legal pages from the business |

The site currently runs on this demo data. Once live suppliers / a payment gateway are connected, set `DISABLE_MOCK_SUPPLIERS=true` and `DISABLE_MOCK_PAYMENTS=true` so the sandbox adapters can never serve real customers.

### Next up

- CMS screens for blog, testimonials and banners/offers (tables exist); site search.
- **Direct-to-storage uploads** via signed upload URLs — serverless request bodies are capped
  (≈4.5 MB on Vercel, 6 MB on Netlify), so large scans will fail through server actions in production.
- Malware scanning of uploads; field-level encryption for passport numbers.
- E-ticket / voucher PDF generation; payments for consultation and service fees.
- Shared rate-limit store (Upstash/Postgres) for multi-instance deployments.
- Generated Supabase TypeScript types (`supabase gen types`) to replace inline casts.
- Scheduled jobs: follow-up and appointment reminders.
- E2E tests (Playwright) against a seeded Supabase instance.

## Visa Consultancy CRM (`/crm`)

Staff-only CRM inside the same app (no public sign-up). Sign in at `/crm/login` with a username or email.

- **Setup:** apply `supabase/migrations/20261126000001…3` (SQL editor or `supabase db push`). Existing platform `super_admin` accounts become CRM Super Admins; or run `node scripts/crm-create-super-admin.mjs --email … --username …` (prompts for the password).
- **Modules:** dashboard, leads (duplicate detection, notes/calls/WhatsApp log), Kanban pipeline with configurable stages, follow-ups & tasks, converted customers with payments and printable receipts, visa applications with status history, private document storage with verification, expenses with approval workflow, reports with Excel/CSV/PDF export, users, roles & module-wise permissions, settings, audit log.
- **Security:** Supabase Auth (hashed passwords, sessions); RBAC in `crm_roles` / `crm_role_permissions` enforced by RLS (`crm_can()`, `crm_in_scope()`) as well as in server actions and the UI; files in the private `crm-documents` bucket are served only via short-lived signed URLs after an RLS check; every change is written to `audit_logs`.
- **Code:** `src/app/crm`, `src/components/crm`, `src/lib/crm` (actions, permissions, reports, xlsx writer).

### Consultations & client profile links (migration `20261222000001`)

Apply this migration **before** deploying the code: the leads list sorts by a column it adds.

- **Consultations** (`/crm/consultations`, needs `leads.view`): every website booking (`CN-…`), its lead
  (`LD-…`), status and time. Staff see bookings of the leads they can see, so unassigned ones are visible only
  to roles with the "all" data scope until someone assigns the lead. A repeat enquiry from a known email updates the existing lead
  and moves it back to the top (`leads.last_enquiry_at`). The leads search accepts CN- numbers.
- **Client link** (customer page → Client profile): a private `/client/<token>` page, valid 30 days, where the
  client fills in their profile and uploads documents without an account. On submit, empty customer/lead fields
  are filled, files wait in Documents for verification and the consultant gets a follow-up task. Staff can
  reopen, replace or turn off the link. Code: `src/lib/crm/client-profile.ts` (form definition),
  `src/lib/crm/actions/client-portal.ts` (public actions), `client-links.ts` (staff actions).

### Billing, agreements, online payments & WhatsApp (migration `20261208000001`)

- **Customer ID / GST / reference no.** — every customer keeps its `CUS-…` ID; customers also get a
  reference number, GSTIN (validated) and GST billing name, shown on receipts and agreements and searchable.
- **Services & Inventory** (`/crm/inventory`, permissions `inventory.*`) — price list with GST rate,
  SAC code and SLA days; optional stock tracking (stock moves when items are sold or removed).
- **Services & billing tab** on a customer — line items from the catalogue build the package amount
  with CGST/SGST (same state) or IGST (customer GSTIN from another state); **payment plan** presets
  (full / 50-50 / 40-30-30 / 4 × 25%) or custom installments, with paid/overdue status.
- **Agreements** — "Generate agreement" snapshots services, GST, payment plan, SLA and the terms from
  CRM → Settings into a printable `AGR-…` document (draft → sent → signed / cancelled). The customer's
  SLA due date (conversion date + longest service SLA) is shown and flagged when overdue.
- **Online payment** — "Payment link" creates a secure `/pay/<token>` page (optionally sent on WhatsApp).
  With `CRM_PAYMENT_GATEWAY=razorpay` the client pays on Razorpay's hosted checkout and the receipt is
  recorded automatically (webhook `/api/payments/razorpay/webhook`, event `payment_link.paid`);
  `mock` simulates payments for testing in development only (on a production build it needs
  `ALLOW_MOCK_PAYMENT_LINKS=true`, which must never be set on the live site).
- **WhatsApp** (`/crm/whatsapp`, permissions `whatsapp.*`) — via the Baileys service in
  [`whatsapp-gateway/`](whatsapp-gateway/README.md). The company number is linked with a pairing code
  (WhatsApp → Linked devices → *Link with phone number*), no QR scan. Chats appear on the WhatsApp page
  and on each lead / customer, matched by phone number.
