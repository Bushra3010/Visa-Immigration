# NewVisa.io — Change Brief Completion Report

Brief: *Final Website Change & Implementation Brief* (28 Nov 2026)
Work done: 30 Nov 2026, on a local build (http://localhost:3000). It has **not** been deployed, and nothing is committed yet.

Status key: **Completed**, **Verified** (it was already in place and I checked it), **Blocked** (it needs something outside the code).

---

## P0: Immediate

| # | Requirement | Status | What was done / evidence |
|---|---|---|---|
| 1.1 | Headline "Your Global Journey. Strategically Guided." | Completed | New single responsive homepage (`src/app/(site)/page.tsx`). The old separate phone and desktop homepages had two H1s; the new page has one. |
| 1.2 | Subheading covering Study, Work, Visitor, Residency, Investment | Completed | Shown in the hero. |
| 1.3 | Two primary actions: Check My Eligibility, Book a Consultation | Completed | Gold primary button and outlined secondary button in the hero. Both are repeated in the process section, the contact section, the mobile menu and the mobile tab bar. |
| 1.4 | Clear, uncluttered first screen | Completed | Removed the five-item CTA strip, the offers carousel and the auto-scrolling destination rail. The hero has one headline, one line of scope, two buttons and four trust facts that can be verified. |
| 1.5 | Sections for services, destinations, Why NewVisa, process, testimonials, FAQs, contact | Completed | All present. The testimonials section only appears when genuine testimonials exist (see 6.2). |
| 1.6 | Assess → Consult → Apply → Track | Completed | Homepage band plus a new `/process` page. Both use the shared content in `src/lib/content/home.ts`. |
| 1.7 | Main CTA visible on mobile; every button works | Completed | The mobile bottom bar has a raised "Eligibility" button on every page. An automated check of 64 internal links found 0 broken. |
| 2 | Navigation: Home, About Us, Countries, Visa Services, Eligibility Assessment, Our Process, Contact Us, Client Login | Completed | `src/components/site/nav-config.ts`. Eligibility is shown as a filled button. The `/immigration` pages used a different header; they now use the same one. The mobile drawer has the same items plus Call and WhatsApp. |
| 8 | Mobile fixes | Completed | Tested at 375 × 812 and 1440 × 900: no horizontal scroll on 13 key pages. Tap targets are 44 px or more. Added a skip link, explicit accessible names on the tab bar, and Escape to close menus. |
| 4 | Working enquiry/contact forms | Completed | Enquiry, consultation and eligibility forms were tested end to end in the browser. They validate, keep the typed values when there is an error, and show a reference ID on success. |
| 5 | CRM lead capture with no silent loss | Completed (code). Needs the migration and a live test | See "Lead integrity" below. |
| — | WhatsApp and consultation links | Completed | WhatsApp is in the tab bar, mobile menu, footer, contact page and homepage. On desktop there is also a floating button, which is hidden on form pages so it never covers form controls. **Confirm that +91 81300 91200 is on WhatsApp Business** (`src/lib/site.ts`). |
| 6.3 | Verify public claims | Completed | Removed "50K+ travellers", "150+ countries", "99% success rate", "24/7 support" and "Faster processing" from the homepage, `/immigration`, country pages and the old header bar. On About, GeM, IATA, B2B partnerships and the 4.9 directory rating are now hidden until evidence is recorded (set `verified: true` in `src/app/(site)/about/page.tsx`). |
| 6.5 | Terms, Privacy, Refund/Cancellation, Grievance | Completed. **Legal review needed** | New pages: `/terms`, `/privacy`, `/refund-policy`, `/grievance`. They are linked in the footer and from every form. |
| 6.6 | "Decisions are made by government authorities; no guarantee" | Completed | In the footer on every page, the homepage, `/process`, the country pages, the form confirmations and the FAQs. |

### Lead integrity (Brief §4, §5 "CRM rule")

Website forms already wrote to `public.leads`, which is the same table the CRM pipeline reads. I added:

- **Create or update.** A repeat submission from the same email updates that person's open lead instead of creating a duplicate, and is logged as a `website_submission` activity (`src/lib/leads/intake.ts`).
- **Source attribution.** Each lead stores the page it came from and any UTM, gclid or fbclid tags (new columns `leads.source_page` and `leads.utm`).
- **Retry, then queue, then log.** A failed CRM write is retried once. If it still fails, the full submission goes into the new `lead_intake_failures` table, the visitor still gets a reference (`LQ-…`), and every administrator gets an in-app alert. If the queue is also unreachable, the full payload is written to the server log under `LEAD_INTAKE_FAILURE`.
- **CRM page.** A new **CRM → Website intake alerts** page (`/crm/intake`) has a red badge count. Staff can turn each queued submission into a lead with one click, or close it with a note. Both actions are audited.
- **Internal notification.** The assigned counsellor gets an alert. If no counsellor is assigned, all administrators are alerted.
- **Tests.** `tests/intake.test.ts` covers attribution filtering, retry, and the last-resort log.

---

## P1: Next

| # | Requirement | Status | Notes |
|---|---|---|---|
| 3 | Standard country and visa pages | Completed | Every country page now has the same sections: Overview, Visa categories, Eligibility & applicant profile, Document checklist, Application steps, Fees & charges (government and NewVisa shown separately), Processing times (with a "not guaranteed" note), FAQs, Official sources, and a CTA. Visa service pages gained the fees, processing note and official-source sections. Official links are in `src/lib/content/official-sources.ts`. |
| 4 | Eligibility assessment refinement | Completed | Added Nationality. Removed the financial step, so the form collects only the fields the brief lists (7 steps became 6). Added a privacy notice before submission, wording that results are preliminary guidance only, and a reference ID on success. |
| 6.1 | About Us: story, Director, team, office photos | Partly done. **Blocked on content** | Added a "Founder & Director" title and an "Our role" section. Team profiles and office photographs need real photos and bios from NewVisa. |
| 6.2 | Genuine testimonials only | Completed. **Blocked on content** | Testimonials are read from the CMS only when `is_published` and the new `consent_obtained` flag are both set. Until then no testimonials are shown anywhere. |
| 6.4 | Explain NewVisa's role and third parties | Completed | `/process` ("What we do / What we never do"), About, and Terms §2–3. |
| 7 | Branding #1E7036 / #C5A253 / #FFFFFF | Completed | Theme tokens updated in `src/app/globals.css`. The old blue accent and the separate phone palette now use the brand green and gold, so the website, forms, login and CRM share one system. Gold text uses a darker shade so it passes WCAG AA contrast. |
| 9 | SEO: unique title, description and H1; sitemap; robots; canonical URLs; structured data | Completed | All 18 key pages checked: one H1 each, a unique title and description, and a canonical URL. The sitemap includes the new pages. JSON-LD added for ProfessionalService and FAQPage on the homepage; country and visa pages already had it. |

## P2: Advanced

| # | Requirement | Status | Notes |
|---|---|---|---|
| 5 | Consultation, registration and client ID, documents, payments and receipts, case milestones, closure | Already in the code. **Not verified** | These exist in the codebase (`consultations`, `crm_customers`, document upload with type/size checks, signed file URLs, payments with receipts, application timeline). They could not be exercised because Supabase is not configured locally. |
| 9 | GA4 and Search Console | Completed in code. **Blocked on IDs** | Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (see `.env.example`). Events: `eligibility_start`, `eligibility_submit`, `enquiry_submit`, `consultation_booking`, `click_to_call`, `whatsapp_click`. These were checked in dev through console debug output; checking them in GA4 DebugView needs the real ID. |
| 9 | Image optimisation and Core Web Vitals | Partly done | The hero image loads with `fetchPriority="high"` and the auto-animating rail was removed. A Lighthouse pass should be run on staging. |

---

## Blocked items

| Item | Dependency | Impact | Recommended resolution |
|---|---|---|---|
| CRM integration test and screenshot of a CRM lead record | Supabase project keys in `.env.local`, plus applying migration `supabase/migrations/20261130000001_lead_intake_reliability.sql` | Forms run in "preview mode" locally and nothing is stored | Add the keys, run `supabase db push`, submit one test lead per form, and confirm each appears in CRM → Leads with its source and page. |
| Customer acknowledgement email or WhatsApp | No email or WhatsApp provider is implemented (`src/lib/notifications/index.ts`) | Acknowledgements are recorded as `skipped`. Visitors still see the on-screen reference and next step. | Choose a provider (for example Resend or Amazon SES; WhatsApp Business API) and implement `emailChannel.send`. |
| Malware scanning of uploads | No scanning service is integrated | File type and size are already validated; content is not scanned | Add a scanning step (for example ClamAV, or a scanning API) before files are stored. |
| GA4 and Search Console | Measurement ID and verification token | No analytics data is collected | Create the GA4 property, set both environment variables, and verify in Search Console. |
| Team profiles, office photos, relevant imagery | Real photos and bios from NewVisa | About page has no team photos; the hero still uses a generic landscape photo | Supply photos and bios. Replace `public/Images/Desktop View Hero Section Image.webp`. |
| Credentials (GeM, partnerships, 4.9 rating; the IATA claim was removed because NewVisa is not IATA-accredited) | Evidence (certificate or listing URL) | Hidden from the public site | Once evidence is on file, set `verified: true` for each one in the About page. |
| Legal pages | Review by a lawyer | Draft text is live in the code | Have counsel review `/terms`, `/privacy`, `/refund-policy` and `/grievance`. In particular, confirm the retention periods (24 months for leads, 12 months for documents, up to 8 years for tax records) and the 15-working-day refund timeline. |
| CMS copy | Country and service text in the database is edited in Admin → Content | Only the bundled fallback copy was reviewed (one superlative softened) | Review the live CMS copy for unsupported claims. |
| Staging URL, deployment, backup and rollback | Hosting access (Cloudflare or OpenNext config exists) | Nothing has been deployed | Deploy to staging with `npm run cf:preview`, take a Supabase backup before applying the migration, and roll back by redeploying the previous build. |
| Real-device testing | Physical Android and iPhone devices | Testing so far was in an emulated 375 px viewport | Test on staging with real devices. |

---

## Test evidence (local)

- `npm run typecheck`: passes.
- `npm run lint`: passes.
- `npm test`: 59 of 59 passing, including the new `intake.test.ts` and updated `scoring.test.ts`.
- `npm run build`: production build succeeds. The new pages are statically generated.
- Browser:
  - 18 pages return 200, each with one H1, a title, a description and a canonical URL.
  - 0 broken links among 64 internal links.
  - No horizontal overflow at 375 px on 13 pages.
  - Enquiry form: blocked without consent, kept the typed values, then showed a reference after consent.
  - Eligibility form: all 6 steps, then a reference ID shown on success.
- Bug found and fixed during QA: the confirmation panel's scroll effect returned a Promise in current Chrome, which crashed React's effect cleanup.

## Admin handover (short)

1. **Apply the migration:** `supabase db push`. It adds `leads.source_page` and `leads.utm`, the `lead_intake_failures` table, and `testimonials.consent_obtained`.
2. **Check CRM → Website intake alerts daily.** It should be empty. For any entry, use **Create lead**, or **Close** it with a note.
3. **Publishing a testimonial:** in the database, set `is_published = true` and `consent_obtained = true` only after you have the client's written permission.
4. **Re-enabling a credential:** edit `CREDENTIALS` in `src/app/(site)/about/page.tsx` and set `verified: true`.
5. **Analytics:** set `NEXT_PUBLIC_GA_MEASUREMENT_ID`, then mark the six events above as key events in GA4.
6. **Contact details** (phone, WhatsApp, hours, address) are all in `src/lib/site.ts`.
