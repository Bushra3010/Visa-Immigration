import type { LandingPage } from "../types";

/**
 * P4 — Corporate immigration, ICT & work permits (brief §5) and
 * P5 — E-visas & online travel authorisations (brief §6).
 *
 * P4 is written for employers, HR / global-mobility teams, multinational
 * companies and skilled employees — not unskilled labour, manpower supply or
 * mass recruitment. The four top-level pages are deliberately differentiated:
 * hub (services overview), programme support (global mobility), the transfer
 * concept (ICT) and sponsored new hires (corporate work permit).
 *
 * Copy is deliberately general: no fees, salary thresholds, processing times
 * or validity periods. Check each page against its `sources` and set
 * `lastReviewed` before it is published.
 */

const ASSIGNEE_DOCUMENTS = [
  "Passport and identity documents for the employee and any accompanying family members",
  "Current employment contract, appointment letter and recent pay slips",
  "Employer letter confirming role, seniority, reporting line and length of service",
  "Degree certificates, transcripts and professional registrations",
  "Detailed CV and a description of the role in the destination country",
  "Marriage and birth certificates for a spouse or partner and dependent children",
];

const CORPORATE_ENTITY_DOCUMENTS = [
  "Incorporation and registration documents for the sending and receiving entities",
  "Evidence of the ownership or group relationship between the two entities",
  "Organisation charts showing where the employee sits before and after the move",
  "Assignment or secondment letter setting out role, duration, salary and benefits",
];

const SOURCES = {
  uscisL1A: { label: "USCIS — L-1A Intracompany Transferee Executive or Manager", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager" },
  uscisL1B: { label: "USCIS — L-1B Intracompany Transferee Specialized Knowledge", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/l-1b-intracompany-transferee-specialized-knowledge" },
  ukSsw: { label: "GOV.UK — Senior or Specialist Worker visa (Global Business Mobility)", url: "https://www.gov.uk/senior-specialist-worker-visa" },
  ukSponsor: { label: "GOV.UK — UK visa sponsorship for employers", url: "https://www.gov.uk/uk-visa-sponsorship-employers" },
  canadaWork: { label: "IRCC — Work in Canada", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html" },
  canadaIct: { label: "IRCC — International Mobility Program: intra-company transferees", url: "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/publications-manuals/operational-bulletins-manuals/temporary-residents/foreign-workers/exemption-codes/intra-company-transferees.html" },
  canadaImpHire: { label: "IRCC — Hire a worker without an LMIA (International Mobility Program)", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/hire-temporary-foreign/international-mobility-program/how-to-hire.html" },
  auSid: { label: "Department of Home Affairs — Skills in Demand visa (subclass 482)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-visa-subclass-482" },
  auSponsorCost: { label: "Department of Home Affairs — Cost of sponsoring (Skilling Australians Fund levy)", url: "https://immi.homeaffairs.gov.au/visas/employing-and-sponsoring-someone/sponsoring-workers/learn-about-sponsoring/cost-of-sponsoring" },
  auWorking: { label: "Department of Home Affairs — Working in Australia", url: "https://immi.homeaffairs.gov.au/visas/working-in-australia" },
  euWork: { label: "European Commission — Migration and Home Affairs: legal migration for work", url: "https://home-affairs.ec.europa.eu/policies/migration-and-asylum/legal-migration-and-resettlement/work_en" },
  euIct: { label: "European Commission — Intra-corporate Transfers Directive", url: "https://home-affairs.ec.europa.eu/policies/migration-and-asylum/legal-migration-and-resettlement/work/intra-corporate-transfers-directive_en" },
  euIctDirective: { label: "EUR-Lex — Directive 2014/66/EU on intra-corporate transfers", url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32014L0066" },
  sgEp: { label: "Ministry of Manpower Singapore — Employment Pass", url: "https://www.mom.gov.sg/passes-and-permits/employment-pass" },
  sgEpEligibility: { label: "Ministry of Manpower Singapore — Employment Pass eligibility and COMPASS", url: "https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility" },
  uaeWorkPermits: { label: "UAE Government portal (u.ae) — Work permits issued by MoHRE", url: "https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/work-permits" },
  uaeFreeZones: { label: "UAE Government portal (u.ae) — Working in free zones", url: "https://u.ae/en/information-and-services/jobs/Sector-of-employment/working-in-free-zones" },
  uaePreparing: { label: "UAE Government portal (u.ae) — Preparing to work: visas, health screening, attestation", url: "https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/preparing-to-work" },
  nzAewv: { label: "Immigration New Zealand — Accredited Employer Work Visa", url: "https://www.immigration.govt.nz/visas/accredited-employer-work-visa/" },
  nzAccreditation: { label: "Immigration New Zealand — AEWV employer accreditation and job check", url: "https://www.immigration.govt.nz/work/for-employers/getting-accreditation-or-approval-to-hire/employer-accreditation-for-the-aewv/aewv-employer-accreditation-and-job-check-process/" },
};

export const P4_PAGES: LandingPage[] = [
  // ------------------------------------------------------------------ Hub
  {
    path: "/corporate-immigration",
    priority: 4,
    pipeline: "corporate",
    label: "Corporate Immigration",
    title: "Corporate Immigration Services for Employers in India",
    description: "Corporate immigration services for employers and HR teams: intra-company transfers, employer-sponsored work permits and documentation for skilled employees.",
    h1: "Corporate Immigration Services for Employers",
    intro: "When a company moves a skilled employee across a border, the immigration route, the documents and the employer's own obligations all have to line up. We help employers in India and their overseas group companies plan each move and prepare the paperwork properly.",
    keywords: [
      "corporate immigration services", "corporate visa assistance", "business immigration services", "corporate immigration consultant",
      "corporate immigration management", "visa assistance for corporate employees",
    ],
    audience: [
      "Indian companies sending managers, specialists and project teams to overseas offices or client sites",
      "Multinational groups transferring employees between an Indian entity and entities abroad",
      "HR, legal and global-mobility teams that need one point of contact for employee immigration paperwork",
      "Skilled professionals whose employer has confirmed an overseas role and asked them to prepare their documents",
    ],
    sections: [
      {
        heading: "What corporate immigration covers",
        body: [
          "Corporate immigration is the work-authorisation side of an international assignment or hire. It starts with a question the business usually asks too late: under which route can this person lawfully do this job in that country? The answer depends on the destination, the relationship between the sending and receiving companies, the employee's role and seniority, and how long the assignment is meant to last.",
          "Most employer-driven routes put part of the application in the employer's hands — a sponsorship approval, a petition, a nomination or a job check — before the employee can apply for a visa. Getting the sequence and the evidence right at the start avoids rework later.",
        ],
      },
      {
        heading: "Routes at a glance",
        bullets: [
          "United States — L-1A and L-1B intracompany transferee classifications, petitioned for by the US employer.",
          "United Kingdom — Global Business Mobility: Senior or Specialist Worker visa, with a licensed UK sponsor.",
          "Canada — intra-company transferee work permits under the International Mobility Program, and LMIA-based employer-specific work permits.",
          "Australia — Skills in Demand visa (subclass 482), with an approved sponsor and a nomination.",
          "European Union — intra-corporate transferee permits issued under each member state's own national rules.",
          "Singapore — Employment Pass, applied for by the employer through the Ministry of Manpower.",
          "UAE and the Gulf — work permits and residence visas for employees in the UAE, and professional work visas for Saudi Arabia and Qatar.",
          "New Zealand — Accredited Employer Work Visa, built on employer accreditation and a job check.",
        ],
      },
      {
        heading: "Transfer, new hire or business visit?",
        body: [
          "Three situations are often confused. A transfer moves an existing employee to a related entity abroad and usually falls under an intra-company route. A new hire or a move to an unrelated employer needs an employer-sponsored work permit. A short trip for meetings or negotiations may fit a business visitor visa — but visitor status does not normally permit productive work, and using it for an assignment puts both the employee and the company at risk.",
          "We start every corporate enquiry by placing the move in the right category, and we say so plainly when a planned assignment does not fit the route the business had in mind.",
        ],
      },
      {
        heading: "How we work with your team",
        body: [
          "A senior consultant takes the brief from HR, maps the route, and issues one checklist for the company and one for the employee. We review documents as they arrive, flag gaps against the published requirements, and coordinate with the receiving entity and its authorised representative where the law requires them to file.",
        ],
      },
    ],
    help: [
      "Route assessment for each employee and destination, based on the published criteria",
      "Separate document checklists for the sending entity, the receiving entity and the employee",
      "Preparation and review of employer letters, role descriptions and supporting evidence",
      "Coordination with the overseas employer, sponsor or authorised representative who files the employer-side application",
      "Visa application preparation for the employee and accompanying family members",
    ],
    documents: [...CORPORATE_ENTITY_DOCUMENTS, ...ASSIGNEE_DOCUMENTS.slice(0, 4)],
    faqs: [
      { question: "Is NewVisa a recruitment or placement agency?", answer: "No. We do not find jobs, supply manpower or place workers with overseas employers. Our corporate service is for companies that already have a named employee and a defined role, and for skilled professionals whose employer is sponsoring or transferring them." },
      { question: "Who files the application — NewVisa or the company?", answer: "It depends on the route. Many countries require the employer, sponsor or a locally authorised representative to file the employer-side application. In those cases we prepare and organise the documentation and coordinate with whoever is entitled to file; the employee's own visa application is prepared with our assistance." },
      { question: "Can you guarantee that a work permit will be approved?", answer: "No. Every sponsorship, petition, nomination and visa is decided by the government authority of the destination country on the facts of the case. Our role is to make sure the route is the right one and the application is accurate, complete and well evidenced." },
      { question: "Do you handle family members as well?", answer: "Yes. Most corporate routes allow a spouse or partner and dependent children to apply alongside or after the employee, under conditions set by the destination country. We include their documents in the same plan." },
    ],
    sources: [],
    lastReviewed: "2026-12-20",
    related: ["/global-mobility", "/intra-company-transfer-visa", "/corporate-work-permit"],
  },

  // ------------------------------------------------------------------ Corporate & B2B mobility desk (developer brief §3)
  {
    path: "/corporate-mobility",
    priority: 4,
    pipeline: "corporate",
    label: "Corporate & B2B Mobility",
    title: "Corporate & B2B Mobility Desk — GST Invoicing & NDA",
    description: "Corporate mobility desk for HR and procurement teams in India: business visas and executive assignments, GST tax invoices, NDA and one point of contact.",
    h1: "Corporate & B2B Mobility",
    intro: "One desk for your company's business visas, executive assignments and employee relocation, with GST invoicing, confidentiality terms and a named contact for your HR and procurement teams.",
    keywords: ["corporate mobility services India", "B2B visa services", "corporate visa desk", "bulk business visa assistance", "employee relocation visa support"],
    audience: [
      "HR and global-mobility teams managing travel or assignments for several employees",
      "Procurement and finance teams that need a GST-registered vendor and a clear scope of work",
      "Companies arranging meetings, incentives, conferences and exhibitions (MICE) abroad",
      "Travel, education and relocation businesses that want a visa documentation partner",
    ],
    sections: [
      {
        heading: "GST-compliant corporate invoicing",
        body: ["We issue SAC-coded tax invoices from New Visa Global Odyssey (GSTIN 07AQUPG7824J1Z9) for corporate travel, MICE and employee relocation services, so that your company can claim Input Tax Credit wherever it is eligible under GST law. Government and visa-centre fees are shown separately from our professional charges."],
      },
      {
        heading: "SLA-driven turnaround and a dedicated desk",
        body: ["Your HR and procurement teams get a single point of contact for bulk business visas and executive assignments. Our own turnaround for document checks and file preparation is agreed in writing before work starts. Embassy and government processing times are outside our control and are not part of that commitment."],
      },
      {
        heading: "NDA and secure document handling",
        body: ["We work under strict non-disclosure commitments. Employee passports and company financials are uploaded through a private, access-controlled client portal over an encrypted connection, never through this enquiry form or ordinary email."],
      },
      {
        heading: "Regulated global partner network",
        body: ["NewVisa is not a law firm. Where a destination requires regulated advice or representation, we follow a transparent co-counsel workflow with independent, licensed immigration practitioners across Canada, Australia, the UK, the Schengen area, the UAE and the USA. You are told who is acting and in what capacity."],
      },
    ],
    help: [
      "Route and visa-category check for each traveller or assignee",
      "One checklist for the company and one for each employee",
      "Preparation and review of invitation letters, cover letters and employer documents",
      "Status updates to your HR contact throughout",
      "GST tax invoices with professional charges shown separately from government fees",
    ],
    faqs: [
      { question: "Can we get a GST invoice for visa services?", answer: "Yes. We issue SAC-coded tax invoices with your company's GSTIN. Whether Input Tax Credit is available depends on your business and how the service is used, so please confirm it with your tax adviser." },
      { question: "Will you sign our company's NDA?", answer: "Yes, we can work under a non-disclosure agreement. Share your standard version with the corporate desk before you send any employee documents." },
      { question: "Do your turnaround commitments cover the embassy's decision?", answer: "No. They cover our own work, such as document review and file preparation. Decisions and processing times belong to the embassy or government authority." },
      { question: "How do employees share their documents?", answer: "Through a private upload link or the client portal once your company is onboarded. Please do not attach passports or financial documents to an email or the enquiry form." },
    ],
    sources: [],
    lastReviewed: "2026-12-22",
    related: ["/corporate-immigration", "/global-mobility", "/intra-company-transfer-visa", "/corporate-work-permit"],
  },

  // ------------------------------------------------------------------ Global mobility
  {
    path: "/global-mobility",
    priority: 4,
    pipeline: "corporate",
    label: "Global Mobility Support",
    title: "Global Mobility Services — Immigration Support for HR Teams",
    description: "Global mobility immigration support for HR teams: plan multiple employee moves, track visa and permit expiry dates, manage dependants and documentation.",
    h1: "Global Mobility Immigration Support for HR Teams",
    intro: "One assignment is a case. Ten assignments across four countries is a programme. We support HR and mobility teams that need a consistent way to plan moves, track status and keep the company on the right side of each country's rules.",
    keywords: [
      "global mobility services", "global mobility immigration", "employee relocation immigration assistance", "international workforce mobility",
      "immigration support for HR teams", "corporate employee mobility",
    ],
    audience: [
      "HR and global-mobility managers responsible for several international assignments at once",
      "Growing Indian companies setting up their first overseas offices and sending founding teams",
      "Multinationals that want Indian-side document preparation handled consistently for every assignee",
      "Project and delivery heads who need realistic immigration lead-in built into deployment plans",
    ],
    sections: [
      {
        heading: "From individual cases to a mobility programme",
        body: [
          "Most companies begin by handling moves one at a time, with each manager chasing documents in a different way. As volumes grow, the same problems repeat: role descriptions that do not match the route, degree certificates that were never attested, start dates fixed before anyone checked what the authority requires.",
          "A programme approach fixes the inputs. We agree standard intake information for every move, standard document packs for each destination you use regularly, and a single status view your team can rely on when the business asks where a case stands.",
        ],
      },
      {
        heading: "What we track for you",
        bullets: [
          "Each employee's route, current stage and outstanding documents",
          "Passport, visa and permit expiry dates, so renewals and extensions are raised early",
          "Changes that may need to be reported or re-approved — a new role, work location, salary or reporting line",
          "Dependants' applications and their own expiry dates",
          "Which entity, sponsor or representative is responsible for each filing",
        ],
      },
      {
        heading: "Compliance is the employer's responsibility too",
        body: [
          "Sponsoring employers usually take on continuing duties: keeping records, reporting changes, paying the worker as declared and making sure nobody works beyond the conditions of their permission. These duties sit with the sponsoring entity and are enforced by the destination country's authority.",
          "We help your team understand what each route expects, keep the supporting records organised, and raise a flag when a planned change to an assignment could affect an employee's status. Where local legal advice is needed, we tell you so and work alongside your adviser.",
        ],
      },
      {
        heading: "Mobility policy and planning",
        body: [
          "Immigration requirements should shape assignment policy, not follow it. We help HR teams build practical rules of thumb into their process — when to start, what the employee must have ready, which moves need a sponsored route rather than a business visit, and how family members are handled — so that the business sets expectations it can keep.",
        ],
      },
    ],
    help: [
      "A standard intake and document process for every international move",
      "Case tracking with expiry and renewal reminders for employees and dependants",
      "Destination-specific document packs for the countries you send people to most often",
      "Briefings for assignees on what they need to prepare and what their permission allows",
      "Coordination with overseas entities, sponsors and their authorised representatives",
    ],
    faqs: [
      { question: "How is this different from your corporate immigration service?", answer: "Corporate immigration is about getting an individual move right. Global mobility support is about running many moves consistently — shared processes, tracking, renewals and reporting for the HR team. Companies often start with a single case and move to programme support as assignments increase." },
      { question: "Do you take over our sponsor or employer compliance duties?", answer: "No. Legal duties attached to a sponsorship or work permit stay with the sponsoring employer. We help you organise records and timelines so those duties are easier to meet, and we point you to qualified local advice where a question goes beyond documentation." },
      { question: "Can you supply staff for our overseas projects?", answer: "No. NewVisa is not a recruitment, staffing or manpower agency. We work with employees you have already hired and selected for an assignment." },
      { question: "Can a managed programme make approvals certain or quicker?", answer: "No. Each application is still decided by the relevant government authority on its own merits and in its own time. Good preparation reduces avoidable queries and rework, but it does not change who decides or how." },
    ],
    sources: [],
    lastReviewed: "2026-12-20",
    related: ["/corporate-immigration", "/intra-company-transfer-visa", "/corporate-work-permit"],
  },

  // ------------------------------------------------------------------ ICT concept
  {
    path: "/intra-company-transfer-visa",
    priority: 4,
    pipeline: "corporate",
    label: "Intra-Company Transfer (ICT)",
    title: "Intra Company Transfer Visa — ICT Visa Assistance",
    description: "Intra-company transfer (ICT) visa assistance for multinational employers: qualifying entities, managerial and specialist roles, and each country's own route.",
    h1: "Intra-Company Transfer (ICT) Visa Assistance",
    intro: "An intra-company transfer moves an existing employee from one entity of a corporate group to a related entity in another country. Almost every major destination has a route for it — but each has its own name, criteria and procedure.",
    keywords: [
      "intra company transfer visa", "ICT visa assistance", "intra-company transferee visa", "intracompany transfer work permit",
      "employee transfer visa", "multinational employee transfer", "international employee transfer visa", "international employee transfer",
      "specialist employee transfer visa", "executive employee transfer visa", "senior employee transfer",
    ],
    audience: [
      "Multinational groups moving managers, executives and specialists between related entities",
      "Indian companies with an overseas parent, subsidiary, branch or affiliate",
      "Employees who have been offered a transfer and want to understand what will be asked of them",
    ],
    sections: [
      {
        heading: "What makes a move an intra-company transfer",
        body: [
          "An ICT route is built on continuity: the same corporate group employs the person before and after the move. Authorities therefore look closely at two things a normal work permit does not — how the sending and receiving entities are related, and how long and in what capacity the employee has already worked for the group.",
          "Because the employee is not being recruited from the open labour market, many ICT routes do not involve a local labour market test. In exchange, the criteria on role, seniority and prior service are usually strict.",
        ],
      },
      {
        heading: "Criteria most ICT routes have in common",
        bullets: [
          "A qualifying relationship between the sending and receiving entities — typically parent, subsidiary, branch or affiliate under common ownership or control",
          "A minimum period of prior employment with the group outside the destination country, set by that country's rules",
          "A role in a defined category — commonly executive or senior manager, or a specialist with knowledge particular to the business; some countries add a graduate trainee category",
          "Genuine operations at both ends, with the receiving entity able to employ and pay the transferee",
          "Pay and conditions that meet the level the destination authority requires",
        ],
      },
      {
        heading: "Every country has its own route and name",
        body: [
          "There is no international ICT visa. The United States uses the L-1 classification; the United Kingdom uses the Senior or Specialist Worker route under Global Business Mobility; Canada issues intra-company transferee work permits under its International Mobility Program; other countries use their general employer-sponsored visa for transfers.",
          "The European Union is a common source of confusion. EU member states do not share one universal ICT permit. The EU ICT Directive sets a common framework, but each participating state implements it through its own national law, with its own permit name, application process and conditions — and some member states, such as Ireland and Denmark, do not take part in the Directive at all.",
        ],
      },
      {
        heading: "Transfers usually stay temporary",
        body: [
          "ICT routes are designed for assignments, not permanent relocation. Many cap the total time a transferee can spend in the country, and some do not count towards settlement. If the long-term plan is for the employee to stay, it is worth comparing the transfer route with a standard sponsored work route before the first application is made.",
        ],
      },
    ],
    help: [
      "Assessment of whether the entity relationship and the employee's service history fit an ICT route",
      "Comparison of the ICT route with other work routes for the same destination",
      "Preparation of group-structure evidence, employer letters and detailed role descriptions",
      "Coordination with the receiving entity or its authorised representative for the employer-side filing",
      "Visa documentation for the transferee and accompanying family",
    ],
    documents: [...CORPORATE_ENTITY_DOCUMENTS, ...ASSIGNEE_DOCUMENTS],
    faqs: [
      { question: "Is there one ICT visa that works for several countries?", answer: "No. Each country runs its own transfer route. Even within the European Union, ICT permits are issued under national rules by individual member states; they are not a single permit valid across the EU, and not every member state participates in the EU ICT Directive." },
      { question: "Our employee joined recently. Can they still be transferred?", answer: "Most ICT routes require a minimum period of employment with the group before the transfer, and the period differs by country and sometimes by role. We check the current requirement for the destination; if the employee does not yet meet it, a different work route may be more suitable." },
      { question: "Can NewVisa arrange a transfer for someone whose company has no overseas entity?", answer: "No. An intra-company transfer needs a genuine related entity in the destination country and an employer that has decided to transfer the person. We do not arrange employers, sponsors or jobs and we are not a placement agency." },
      { question: "Who decides whether the transfer is approved?", answer: "The immigration authority of the destination country. It assesses the entities, the role and the employee against its own rules, and may ask for further evidence or refuse. We cannot influence or guarantee that decision." },
    ],
    sources: [],
    lastReviewed: "2026-12-20",
    related: ["/corporate-immigration", "/corporate-work-permit", "/global-mobility"],
  },

  // ------------------------------------------------------------------ Corporate work permit
  {
    path: "/corporate-work-permit",
    priority: 4,
    pipeline: "corporate",
    label: "Employer-Sponsored Work Permits",
    title: "Corporate Work Permit Assistance — Employer-Sponsored Visas",
    description: "Corporate work permit assistance for employers sponsoring skilled hires and assignees abroad: sponsorship steps, work authorisation and visa documentation.",
    h1: "Employer-Sponsored Work Permit Assistance",
    intro: "Not every overseas role is a transfer. When a company hires a skilled professional into a foreign entity, or sends someone who does not meet transfer criteria, the answer is an employer-sponsored work permit.",
    keywords: [
      "corporate work permit assistance", "employer-sponsored work visa", "employer-sponsored work permit", "work authorisation for employees",
      "work visa for IT professionals",
    ],
    audience: [
      "Overseas employers and group entities hiring a skilled professional from India",
      "Companies whose employee does not meet the prior-service or entity criteria of an intra-company route",
      "IT professionals, engineers and other specialists with a confirmed offer from a sponsoring employer",
    ],
    sections: [
      {
        heading: "Sponsored work permit or intra-company transfer?",
        body: [
          "The two are easy to mix up because both are employer-driven. A transfer relies on the employee's existing service with the same corporate group. A sponsored work permit relies on the job itself: a specific employer, a specific role, and the employer's standing with the authority. It is the usual route for new hires, for moves between unrelated companies, and for employees who have not been with the group long enough to transfer.",
          "Sponsored routes often lead further than transfer routes — some can count towards permanent residence — but they generally ask more of the employer.",
        ],
      },
      {
        heading: "The usual building blocks",
        bullets: [
          "Employer approval — the employer is licensed, accredited or approved as a sponsor, or registered with the labour authority",
          "The position — the role is nominated, certified or checked against occupation lists, skill levels and pay requirements",
          "Labour market step — some countries require the employer to show the role was advertised locally or that an exemption applies",
          "The worker — the employee shows qualifications, experience and, where required, language ability, registration, health and character",
          "After arrival — residence registration, identity cards or medical checks, depending on the country",
        ],
      },
      {
        heading: "What 'work authorisation' means in practice",
        body: [
          "A work permit is almost always tied to conditions: a named employer, a defined occupation and sometimes a location. Changing any of these may need a fresh approval before the change takes effect. Employees should know exactly what their permission allows, and employers should check before altering a role, lending the worker to a client site or extending an assignment.",
        ],
      },
      {
        heading: "Where each party's responsibility lies",
        body: [
          "Employer-side steps — sponsor applications, nominations, labour certifications — are made by the employer or its authorised representative in the destination country. The employee then applies for the visa or permit. We prepare and review the documents for both sides, keep the sequence on track from India, and make sure what the employer declares and what the employee submits tell the same story.",
        ],
      },
    ],
    help: [
      "Identifying the correct sponsored route for the role, destination and employee profile",
      "Checklists for the employer-side application and for the employee's visa",
      "Review of job descriptions, contracts and qualification evidence against published criteria",
      "Guidance on attestation, apostille and translation of Indian documents",
      "Application preparation for the employee and family members",
    ],
    documents: [
      "Signed job offer or employment contract from the sponsoring employer",
      "Employer's sponsorship, accreditation or registration details, where the route requires them",
      ...ASSIGNEE_DOCUMENTS.filter((d) => !d.startsWith("Current employment contract")),
      "Experience letters from previous employers describing duties and dates",
    ],
    faqs: [
      { question: "Can NewVisa find me an employer or a sponsored job abroad?", answer: "No. We are not a recruitment or placement agency and we do not offer jobs or sponsorship. We assist once a genuine employer has made an offer and is prepared to sponsor the role." },
      { question: "Our company has never sponsored a foreign worker. Where do we start?", answer: "With the employer-side requirement of the destination country — a sponsor licence, accreditation, registration or similar. We explain what the authority asks for and help assemble the documents; the application itself is made by the employing entity or its authorised representative." },
      { question: "Can the employee change employer after arriving?", answer: "Usually only with a new approval. Most sponsored permits are tied to the sponsoring employer and role. The rules for changing employer differ by country and we confirm the current position before any change is made." },
      { question: "Does a job offer mean the permit will be granted?", answer: "No. The offer is one requirement among several. The destination country's authority decides the employer-side application and the worker's visa separately, and either can be refused." },
    ],
    sources: [],
    lastReviewed: "2026-12-20",
    related: ["/corporate-immigration", "/intra-company-transfer-visa", "/global-mobility"],
  },

  // ------------------------------------------------------------------ USA L-1
  {
    path: "/corporate-immigration/usa-l1-visa",
    priority: 4,
    pipeline: "corporate",
    destination: "usa",
    parent: "/corporate-immigration",
    label: "USA L-1 Visa",
    title: "USA L-1 Visa — L-1A and L-1B Transfer Documentation",
    description: "USA L-1 visa documentation support for multinational employers: L-1A for managers and executives, L-1B for specialised knowledge staff, and blanket L petitions.",
    h1: "USA L-1 Intracompany Transferee Visa",
    intro: "The L-1 classification lets a multinational group transfer an employee from a related entity abroad to its US operations. L-1A covers managers and executives; L-1B covers employees with specialised knowledge.",
    keywords: ["USA L-1 visa", "L-1A executive transfer", "L-1B specialised knowledge"],
    audience: [
      "Indian companies with a US parent, subsidiary, branch or affiliate",
      "US employers bringing managers, executives or specialised-knowledge staff from their Indian entity",
      "Companies sending an executive or manager to establish a new US office",
    ],
    sections: [
      {
        heading: "L-1A and L-1B compared",
        bullets: [
          "L-1A — for employees coming to work in a managerial or executive capacity, as US immigration rules define those terms. Supervising staff alone is not enough; the duties themselves are examined.",
          "L-1B — for employees with specialised knowledge of the organisation's products, services, research, systems or procedures. The knowledge must be distinct from what is generally held in the industry.",
        ],
      },
      {
        heading: "Core requirements",
        bullets: [
          "A qualifying relationship between the US employer and the foreign entity — parent, branch, subsidiary or affiliate",
          "The group is doing business in the United States and in at least one other country",
          "The employee has completed the required continuous period of employment with the qualifying organisation abroad",
          "The employee's role abroad was managerial, executive or involved specialised knowledge, and the US role qualifies under L-1A or L-1B",
        ],
      },
      {
        heading: "How the L-1 process runs",
        body: [
          "The L-1 begins with the employer, not the employee. The US employer files a petition for the worker with U.S. Citizenship and Immigration Services (USCIS). Once the petition is approved, the employee applies for the L-1 visa at a US consular post and attends an interview; family members apply for the dependent classification.",
          "Larger organisations that meet USCIS criteria can hold a blanket L approval. With a blanket in place, the qualifying relationship is established once, and eligible employees can take their documents directly to the consular post instead of waiting for an individual petition. Whether a company qualifies for a blanket, and whether a particular employee can use it, depends on the published criteria.",
        ],
      },
      {
        heading: "New offices and long-term plans",
        body: [
          "A company opening its first US office can use the L-1 for the person sent to set it up, with additional evidence about premises and the planned operation. The L-1 is a temporary classification with limits on total stay that differ between L-1A and L-1B; employers who expect the move to become permanent should take US legal advice on the options early.",
        ],
      },
    ],
    help: [
      "Initial review of the entity relationship and the employee's role against L-1A and L-1B criteria",
      "Collection and organisation of Indian-side corporate and employment evidence for the petition",
      "Drafting support for detailed role descriptions and organisation charts",
      "Coordination with the US employer and its authorised representative, who prepare and file the petition",
      "Visa application form and interview preparation for the employee and family",
    ],
    documents: [...CORPORATE_ENTITY_DOCUMENTS, ...ASSIGNEE_DOCUMENTS, "Evidence that both entities are actively doing business, such as financial statements and tax filings"],
    faqs: [
      { question: "Who files the L-1 petition?", answer: "The US employer. The petition is filed with USCIS by the employer or its authorised representative, normally a US immigration attorney. NewVisa is not a law firm and does not file petitions; we assist with documentation from India and with the employee's consular visa application." },
      { question: "Can an individual apply for an L-1 visa on their own?", answer: "No. There is no self-sponsored L-1. It requires a qualifying US employer related to the company you already work for abroad. We do not arrange US employers or jobs." },
      { question: "What is a blanket L petition?", answer: "It is an approval held by an eligible organisation that pre-establishes its qualifying corporate relationships. Employees of that organisation who meet the criteria can then apply at the consular post on the strength of the blanket approval rather than an individual petition." },
      { question: "If the petition is approved, is the visa certain?", answer: "No. USCIS decides the petition and a consular officer decides the visa application separately. Both decisions rest with the US Government and neither can be guaranteed." },
    ],
    sources: [SOURCES.uscisL1A, SOURCES.uscisL1B],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/uk-senior-or-specialist-worker"],
  },

  // ------------------------------------------------------------------ UK
  {
    path: "/corporate-immigration/uk-senior-or-specialist-worker",
    priority: 4,
    pipeline: "corporate",
    destination: "uk",
    parent: "/corporate-immigration",
    label: "UK Senior or Specialist Worker Visa",
    title: "UK Senior or Specialist Worker Visa — GBM Assistance",
    description: "UK Senior or Specialist Worker visa assistance under Global Business Mobility: sponsor licence, Certificate of Sponsorship and visa documentation from India.",
    h1: "UK Senior or Specialist Worker Visa (Global Business Mobility)",
    intro: "The Senior or Specialist Worker visa is the UK's route for multinational groups transferring senior managers and specialist employees to the group's UK branch. It replaced the Intra-company Transfer visa.",
    keywords: ["UK Global Business Mobility visa", "UK Senior or Specialist Worker visa", "UK ICT visa (legacy phrase)"],
    audience: [
      "Groups transferring a senior manager or specialist from India to their UK branch",
      "UK entities that hold, or are applying for, a sponsor licence for the Global Business Mobility routes",
      "Employees who have been told they will need a Certificate of Sponsorship for a UK assignment",
    ],
    sections: [
      {
        heading: "Where the 'UK ICT visa' went",
        body: [
          "People still search for the UK ICT visa or Intra-company Transfer visa. That is a legacy name. The route was replaced by the Senior or Specialist Worker visa, one of several routes grouped under Global Business Mobility. The other Global Business Mobility routes — for graduate trainees, businesses expanding to the UK, service suppliers and secondments — serve different purposes and have their own criteria.",
        ],
      },
      {
        heading: "Core requirements",
        bullets: [
          "The employee is an existing employee of the sponsoring organisation and has worked for it outside the UK",
          "The UK business holds a sponsor licence covering this route",
          "The sponsor assigns the employee a Certificate of Sponsorship describing the role",
          "The job is in an eligible occupation and is paid at or above the level the Home Office sets for the route",
          "The employee has worked for the group overseas for the required period, unless an exemption for higher earners applies",
        ],
      },
      {
        heading: "The sponsor's part",
        body: [
          "A UK employer cannot use this route without a sponsor licence. Applying for the licence, assigning Certificates of Sponsorship and meeting the continuing sponsor duties — record keeping, reporting changes, monitoring attendance — are the UK business's legal responsibilities and are carried out by its own authorising officer and key personnel.",
          "We support the Indian side of the process: establishing the evidence of the link between the entities, the employee's service history and role, and the documents the worker submits with the visa application.",
        ],
      },
      {
        heading: "A temporary route",
        body: [
          "The Senior or Specialist Worker visa does not by itself lead to settlement in the UK, and there is a limit on the total time a worker can hold Global Business Mobility permission. Where the business intends the employee to remain in the UK long term, the Skilled Worker route is a separate option with different requirements, and the choice is best made before the first application.",
        ],
      },
    ],
    help: [
      "Checking the employee's role, service history and the entity link against the published route requirements",
      "Preparing Indian-side corporate and employment evidence for the UK sponsor",
      "Document checklist and application preparation for the worker's visa",
      "Applications for a partner and dependent children",
      "Coordination with the UK sponsor's HR team or representative on timing of the Certificate of Sponsorship",
    ],
    documents: [
      "Certificate of Sponsorship reference number from the UK sponsor",
      "Evidence of employment with the employer outside the UK for the required period, such as pay slips and bank statements",
      ...ASSIGNEE_DOCUMENTS.filter((d) => !d.startsWith("Detailed CV")),
      "Tuberculosis test certificate from an approved clinic, where required for applicants from India",
    ],
    faqs: [
      { question: "Is the UK ICT visa still available?", answer: "Not under that name. The Intra-company Transfer route was replaced by the Global Business Mobility: Senior or Specialist Worker visa. Existing permission granted under the old route is dealt with under the current rules." },
      { question: "Can NewVisa obtain a sponsor licence or a Certificate of Sponsorship for us?", answer: "No. Only the UK business can apply for a sponsor licence and assign a Certificate of Sponsorship, and the sponsor duties remain with it. We help prepare supporting documentation and coordinate the employee's side of the process." },
      { question: "Does this visa lead to indefinite leave to remain?", answer: "Not by itself. Time on the Senior or Specialist Worker route does not count towards settlement in the way some other work routes do. We explain the alternatives if long-term residence is the aim." },
      { question: "Who decides the visa application?", answer: "UK Visas and Immigration, part of the Home Office. It decides both the sponsor licence and the worker's visa, and a valid Certificate of Sponsorship does not guarantee that the visa will be granted." },
    ],
    sources: [SOURCES.ukSsw, SOURCES.ukSponsor],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/eu-ict-permit"],
  },

  // ------------------------------------------------------------------ Canada ICT
  {
    path: "/corporate-immigration/canada-ict-work-permit",
    priority: 4,
    pipeline: "corporate",
    destination: "canada",
    parent: "/corporate-immigration",
    label: "Canada ICT Work Permit",
    title: "Canada ICT Work Permit — Intra-Company Transferee Help",
    description: "Canada intra-company transferee work permit assistance: LMIA-exempt transfers under the International Mobility Program versus LMIA-based employer permits.",
    h1: "Canada Intra-Company Transferee Work Permit",
    intro: "Canada allows multinational companies to transfer executives, senior managers and specialised-knowledge workers to a related Canadian entity without a Labour Market Impact Assessment, under the International Mobility Program.",
    keywords: ["Canada ICT work permit", "Canada intra-company transferee work permit", "Canada employer-specific work permit"],
    audience: [
      "Indian companies with a Canadian parent, subsidiary, branch or affiliate",
      "Canadian entities receiving a transferee from their Indian operations",
      "Employers deciding between an intra-company transfer and an LMIA-based hire",
    ],
    sections: [
      {
        heading: "Two kinds of employer-specific work permit",
        body: [
          "Canadian work permits that name a particular employer fall into two groups. Under the Temporary Foreign Worker Program, the employer must first obtain a Labour Market Impact Assessment (LMIA). Under the International Mobility Program, certain categories are LMIA-exempt, for example because the work brings a significant benefit to Canada or is covered by an international agreement.",
          "The intra-company transferee category sits in the second group. It is still an employer-specific work permit — the transferee may work only for the named Canadian entity — but no LMIA is needed.",
        ],
      },
      {
        heading: "Who can be transferred",
        bullets: [
          "Executives and senior managers who direct the enterprise or a major function of it",
          "Functional managers responsible for an essential function at a senior level",
          "Specialised-knowledge workers with advanced, proprietary knowledge of the company's products, services or processes",
          "In each case, an employee with the required period of recent continuous employment with the group outside Canada",
        ],
      },
      {
        heading: "What the companies must show",
        body: [
          "Officers examine the corporate side as carefully as the individual. The Canadian and foreign entities must have a qualifying relationship, both must be actively doing business, and the Canadian entity must be able to support the position. The specialised-knowledge category receives particular scrutiny, including whether the knowledge is truly uncommon and whether the pay reflects it.",
          "For LMIA-exempt permits the Canadian employer submits an offer of employment to Immigration, Refugees and Citizenship Canada (IRCC) through the Employer Portal before the worker applies. The worker then applies for the work permit using the offer number.",
        ],
      },
      {
        heading: "When an LMIA-based permit fits better",
        body: [
          "If the employee has not been with the group long enough, the entities are not related in a qualifying way, or the role does not meet the executive, managerial or specialised-knowledge definitions, the employer may need to go through the LMIA process instead. That route asks the employer to apply to Employment and Social Development Canada first, and has its own requirements, including on wages.",
        ],
      },
    ],
    help: [
      "Assessment of whether the transfer fits the intra-company category or needs an LMIA-based route",
      "Preparation of corporate relationship evidence and specialised-knowledge or managerial role descriptions",
      "Coordination with the Canadian employer, which submits the offer of employment to IRCC",
      "Work permit application preparation and document review for the employee",
      "Guidance on applications for a spouse or partner and dependent children under the current rules",
    ],
    documents: [...CORPORATE_ENTITY_DOCUMENTS, ...ASSIGNEE_DOCUMENTS, "Offer of employment number issued to the Canadian employer"],
    faqs: [
      { question: "Is a Canada ICT work permit an open work permit?", answer: "No. It is employer-specific. The transferee can work only for the Canadian entity named on the permit, in the role described." },
      { question: "Does the Canadian employer need an LMIA for a transferee?", answer: "Not for a genuine intra-company transfer that meets the category's requirements, because it is LMIA-exempt under the International Mobility Program. The employer must still submit the offer of employment to IRCC and meet employer compliance conditions." },
      { question: "Can time on an ICT work permit help with permanent residence?", answer: "Skilled Canadian work experience can be relevant to some permanent residence programmes, but a work permit does not carry any entitlement to permanent residence. PR is a separate application with its own criteria, which we can assess separately." },
      { question: "Can NewVisa guarantee the work permit?", answer: "No. IRCC officers decide each work permit application on the evidence, and can refuse where they are not satisfied about the company relationship, the role or the applicant. We do not provide jobs or Canadian employers." },
    ],
    sources: [SOURCES.canadaWork, SOURCES.canadaIct, SOURCES.canadaImpHire],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/usa-l1-visa"],
  },

  // ------------------------------------------------------------------ Australia 482
  {
    path: "/corporate-immigration/australia-482-skills-in-demand",
    priority: 4,
    pipeline: "corporate",
    destination: "australia",
    parent: "/corporate-immigration",
    label: "Australia Skills in Demand Visa (482)",
    title: "Australia Subclass 482 — Skills in Demand Visa Assistance",
    description: "Australia Skills in Demand visa (subclass 482) assistance for employers and skilled staff: sponsorship, nomination and visa documentation from India.",
    h1: "Australia Skills in Demand Visa (Subclass 482)",
    intro: "The Skills in Demand visa is Australia's main temporary employer-sponsored work visa. It replaced the Temporary Skill Shortage visa and keeps the subclass number 482.",
    keywords: ["Australia subclass 482", "Skills in Demand visa", "Australia employer-sponsored visa"],
    audience: [
      "Australian businesses sponsoring a skilled worker from India",
      "Indian companies placing an employee with their Australian entity",
      "Skilled professionals with a confirmed offer from an Australian employer willing to sponsor",
    ],
    sections: [
      {
        heading: "Three stages, three decisions",
        bullets: [
          "Sponsorship — the employer applies to be approved as a standard business sponsor, or already holds a labour agreement with the Australian Government.",
          "Nomination — the sponsor nominates a specific position and occupation, and shows it meets the requirements for pay, genuineness and, where applicable, labour market testing.",
          "Visa — the worker applies for the subclass 482 visa and shows the skills, experience, English ability, health and character required for the nominated occupation.",
        ],
      },
      {
        heading: "The streams in general terms",
        body: [
          "The Skills in Demand visa is organised into streams. One stream is aimed at highly paid specialists across most occupations; another covers occupations on a core skills list maintained by the Australian Government; and a labour agreement stream applies where the employer has negotiated an agreement for its industry or business. Which stream applies decides the occupation and salary rules the nomination must meet.",
          "Stream criteria and the occupation list are revised from time to time, so we check the nomination against the Department of Home Affairs' current published requirements rather than rely on what applied to an earlier case.",
        ],
      },
      {
        heading: "What employers should prepare for",
        body: [
          "Sponsorship brings obligations: paying the worker in line with the nomination and Australian market rates, keeping records, cooperating with inspectors and notifying the Department of certain changes. The nomination also attracts a training levy payable by the employer, which cannot be passed on to the worker.",
          "For intra-group moves, the Department of Home Affairs does not list a dedicated intra-company transfer visa of the kind the US or UK has; transfers to an Australian entity are commonly made through this employer-sponsored route, under which an overseas business can also be approved as the sponsor.",
        ],
      },
      {
        heading: "After the visa is granted",
        body: [
          "The visa is tied to the sponsoring employer and the nominated occupation. Workers who stop working for their sponsor have a limited period to find a new sponsor or make other arrangements. Some holders may later be eligible for permanent residence through an employer-nominated visa, which is a separate application with its own criteria.",
        ],
      },
    ],
    help: [
      "Matching the role to the correct occupation and stream under the current published lists",
      "Document checklists for sponsorship, nomination and visa stages",
      "Preparation of the worker's skills, employment and English-language evidence",
      "Guidance on skills assessment where one is required for the occupation",
      "Coordination with the Australian sponsor or its authorised representative, who lodges the sponsorship and nomination",
    ],
    documents: [
      "Employment contract with the Australian sponsor reflecting the nominated position",
      ...ASSIGNEE_DOCUMENTS.filter((d) => !d.startsWith("Current employment contract")),
      "Employment reference letters covering the relevant work experience",
      "English language test results, unless an exemption applies",
      "Skills assessment, where required for the occupation or passport",
    ],
    faqs: [
      { question: "Is the TSS visa the same as the Skills in Demand visa?", answer: "The Skills in Demand visa replaced the Temporary Skill Shortage (TSS) visa. The subclass number, 482, stayed the same, but the streams and several requirements changed, so older guidance about the TSS visa may no longer be accurate." },
      { question: "Can I apply for a subclass 482 visa without an employer?", answer: "No. The visa needs an approved sponsor and an approved or lodged nomination for a specific position. NewVisa does not provide employers or sponsorship and is not a recruitment agency." },
      { question: "Who lodges the sponsorship and nomination?", answer: "The Australian employer, directly or through its authorised representative. We assist with documentation and coordination from India and with preparing the worker's visa application material." },
      { question: "Is approval assured once the employer nominates me?", answer: "No. Sponsorship, nomination and visa are each decided by the Department of Home Affairs, and a visa can be refused even where the nomination is approved." },
    ],
    sources: [SOURCES.auSid, SOURCES.auSponsorCost, SOURCES.auWorking],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/new-zealand-aewv"],
  },

  // ------------------------------------------------------------------ EU ICT
  {
    path: "/corporate-immigration/eu-ict-permit",
    priority: 4,
    pipeline: "corporate",
    destination: "europe",
    parent: "/corporate-immigration",
    label: "EU ICT Permits",
    title: "EU ICT Permit — Intra-Corporate Transferee Permits in Europe",
    description: "EU ICT permit assistance for multinational employers: intra-corporate transferee permits are issued nationally by each participating state under its own rules.",
    h1: "Intra-Corporate Transferee (ICT) Permits in EU Member States",
    intro: "The EU has a common framework for transferring managers, specialists and trainees from outside the EU to a group entity inside it. It is not a single European permit: each participating member state issues its own, under its own national rules.",
    keywords: ["EU ICT permit", "intra-corporate transferee permit"],
    audience: [
      "Groups transferring managers, specialists or trainee employees from India to an entity in an EU member state",
      "Employers planning for a transferee to work in more than one EU country during an assignment",
      "HR teams that need to know which country's rules apply to a European assignment",
    ],
    sections: [
      {
        heading: "One Directive, many national permits",
        body: [
          "The EU Intra-Corporate Transfer Directive sets out who counts as an intra-corporate transferee and the minimum rights they have. Member states then write it into their own law. As a result the application channel, document list and decision-making authority differ from country to country, and each state decides whether the application is made by the transferee or by the host entity.",
          "Not every EU country takes part. Ireland and Denmark do not participate in the Directive and use their own national work permission schemes for transfers. The Directive also leaves participating states free to issue other national work permits to people who fall outside it, and a national route is sometimes the better fit.",
        ],
      },
      {
        heading: "Who the framework covers",
        bullets: [
          "Managers — employees holding a senior position who direct the host entity or a department of it",
          "Specialists — employees with specialised knowledge essential to the host entity's activities, techniques or management",
          "Trainee employees — graduates transferred for career development or training, on paid terms",
          "In every case, a person employed by the group outside the EU for a prior period, transferred temporarily to an entity of the same group",
        ],
      },
      {
        heading: "Working in a second member state",
        body: [
          "A feature of the framework is intra-EU mobility. A transferee holding an ICT permit from one participating state may, under conditions, work at a group entity in another participating state. Shorter stays generally follow a lighter procedure, often a notification by the host entity; longer stays generally need a mobility permit or application in the second state.",
          "This is not free movement. The second state applies its own procedure and can object or refuse, and states outside the Directive are not covered at all. Business travel across the Schengen area and the right to work in each country are also separate questions.",
        ],
      },
      {
        heading: "Choosing the right country to apply in",
        body: [
          "Where an assignment covers several countries, the application is normally made in the member state where the transferee will spend the longest period. Getting this wrong at the planning stage is a common cause of delay, so we ask for the full assignment pattern before recommending a filing strategy.",
        ],
      },
    ],
    help: [
      "Identifying the member state whose rules apply and whether it takes part in the ICT Directive",
      "Comparing the national ICT permit with other national work routes for that country",
      "Preparing group-structure, assignment and qualification evidence, with translations and legalisation where required",
      "Coordination with the host entity, which in many states initiates or supports the application",
      "National visa application preparation for the transferee and family members",
    ],
    documents: [
      ...CORPORATE_ENTITY_DOCUMENTS,
      ...ASSIGNEE_DOCUMENTS,
      "Evidence of health insurance cover as required by the member state",
      "Apostilled or legalised copies and certified translations, where the national authority asks for them",
    ],
    faqs: [
      { question: "Does an EU ICT permit let me work anywhere in the EU?", answer: "No. It is a national permit issued by one member state. Work in another participating state is possible only under that second state's mobility procedure, and countries that do not take part in the Directive, including Ireland and Denmark, are outside the scheme." },
      { question: "Is the ICT permit the same as the EU Blue Card?", answer: "No. The EU Blue Card is a separate EU scheme for highly qualified non-EU nationals taking up employment in a member state. The ICT permit is for temporary transfers within a corporate group, of an employee who already works for that group outside the EU." },
      { question: "Can the transferee stay on permanently?", answer: "ICT permits are temporary and capped in total length, with limits that differ by category. Staying longer generally means moving to a different national residence title, where the member state's rules allow it." },
      { question: "Who grants the permit?", answer: "The immigration or labour authority of the member state concerned, applying its national law. There is no EU-level application or decision, and NewVisa cannot guarantee the outcome." },
    ],
    sources: [SOURCES.euWork, SOURCES.euIct, SOURCES.euIctDirective],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/uk-senior-or-specialist-worker"],
  },

  // ------------------------------------------------------------------ Singapore
  {
    path: "/corporate-immigration/singapore-employment-pass",
    priority: 4,
    pipeline: "corporate",
    destination: "singapore",
    parent: "/corporate-immigration",
    label: "Singapore Employment Pass",
    title: "Singapore Employment Pass — Employer Application Assistance",
    description: "Singapore Employment Pass assistance for employers and professionals: COMPASS framework, qualifying salary set by MOM and document preparation from India.",
    h1: "Singapore Employment Pass",
    intro: "The Employment Pass is Singapore's work pass for foreign professionals, managers and executives. The employer applies for it through the Ministry of Manpower, and candidates are assessed on salary and on a points framework called COMPASS.",
    keywords: ["Singapore Employment Pass"],
    audience: [
      "Singapore-registered companies hiring or transferring a professional from India",
      "Indian groups staffing a Singapore regional office",
      "Professionals, managers and executives with a confirmed offer from a Singapore employer",
    ],
    sections: [
      {
        heading: "A two-stage assessment",
        body: [
          "An Employment Pass candidate must first earn at least the qualifying salary set by the Ministry of Manpower (MOM). The benchmark is not a single figure: it rises with the candidate's age and is higher in some sectors. We confirm the current benchmark for the candidate's profile rather than quote a number that may be out of date.",
          "Candidates must then pass the Complementarity Assessment Framework, known as COMPASS, unless an exemption applies.",
        ],
      },
      {
        heading: "How COMPASS looks at an application",
        bullets: [
          "Individual attributes — the candidate's salary relative to local peers in the sector, and their qualifications",
          "Firm-related attributes — the nationality diversity of the employer's workforce, and its support for local employment",
          "Bonus criteria — for example, roles in occupations where Singapore has identified a skills shortage, and firms contributing to strategic economic priorities",
          "Points are added across the criteria, so a weaker score on one can be balanced by a stronger score on another",
        ],
      },
      {
        heading: "The employer makes the application",
        body: [
          "A candidate cannot apply for an Employment Pass personally. The Singapore employer, or an employment agent it appoints, submits the application through MOM's online system. Before applying, most employers must also advertise the role on Singapore's national jobs portal and consider candidates fairly; MOM publishes the situations in which this step and COMPASS do not apply, including provisions for certain intra-corporate transferees.",
          "Where qualifications are relied on in the application, MOM asks for verification proof from a source it accepts, such as one of its selected background-screening companies. Indian degree holders should allow time for this.",
        ],
      },
      {
        heading: "Family and renewals",
        body: [
          "Pass holders who meet a further salary condition can apply to bring a spouse and children on Dependant's Passes. The Employment Pass is applied for by a specific employer, which must cancel it when the pass holder stops working for it; a new Singapore employer makes its own application, and renewals are assessed under the rules in force at that time.",
        ],
      },
    ],
    help: [
      "Preliminary review of the candidate's profile against the current MOM criteria and COMPASS",
      "Collating educational and employment documents and arranging qualification verification",
      "Checklist for the employer's application and for dependants' passes",
      "Coordination with the Singapore employer or its appointed employment agent, who submits the application",
      "Pre-departure guidance on the steps to complete after in-principle approval",
    ],
    documents: [
      "Passport personal-particulars page",
      "Degree certificates and transcripts, with verification proof where MOM requires it",
      "Detailed CV and employment history",
      "Job description and offer details from the Singapore employer",
      "The employer's latest business profile from Singapore's company registry",
      "Marriage and birth certificates for family members applying for Dependant's Passes",
    ],
    faqs: [
      { question: "Can I apply for an Employment Pass myself?", answer: "No. The application is made by the Singapore employer or its appointed employment agent. NewVisa does not offer jobs in Singapore and is not an employment agency; we assist with documentation once an employer has made an offer." },
      { question: "What salary is needed for an Employment Pass?", answer: "MOM sets a qualifying salary that varies with age and sector and revises it periodically. We check the current benchmark and MOM's self-assessment tool for the candidate rather than state a fixed figure." },
      { question: "Is there a quota for Employment Passes?", answer: "The Employment Pass is not subject to the foreign-worker quota that applies to some other Singapore work passes. Candidates are assessed individually on the qualifying salary and COMPASS." },
      { question: "Who approves the pass?", answer: "The Ministry of Manpower. It assesses every application and renewal on its own criteria, and meeting the salary benchmark and COMPASS does not guarantee approval." },
    ],
    sources: [SOURCES.sgEp, SOURCES.sgEpEligibility],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/uae-gcc-work-visa"],
  },

  // ------------------------------------------------------------------ UAE / GCC
  {
    path: "/corporate-immigration/uae-gcc-work-visa",
    priority: 4,
    pipeline: "corporate",
    destination: "uae",
    parent: "/corporate-immigration",
    label: "UAE & GCC Work Visas",
    title: "UAE Employment Visa & GCC Professional Work Permit Help",
    description: "UAE employment visa and professional work permit assistance for employers and skilled staff, plus Saudi and Qatar professional work visas and attestation.",
    h1: "UAE Employment Visa & GCC Professional Work Visas",
    intro: "Work authorisation in the Gulf starts with the employer: the company applies for the work permit or work visa and the employee's residence follows from it. We assist skilled professionals and their employers with the Indian-side documentation, including degree attestation.",
    keywords: ["UAE employment visa", "UAE professional work permit", "Qatar professional work visa", "Saudi professional work visa"],
    audience: [
      "UAE mainland and free-zone companies hiring or transferring a professional from India",
      "Indian groups staffing an entity in the UAE, Saudi Arabia or Qatar",
      "Qualified professionals — engineers, IT specialists, finance and managerial staff — with a signed offer from a Gulf employer",
    ],
    sections: [
      {
        heading: "UAE: mainland and free zone",
        body: [
          "How a UAE work permit is issued depends on where the employer is licensed. Mainland companies obtain work permits through the Ministry of Human Resources and Emiratisation (MOHRE). Companies established in a free zone deal with that free zone's own authority, which applies its own employment regulations.",
          "On the mainland the employer applies for the standard work visa. Free-zone employees are sponsored by the free zone authority itself rather than directly by their employer. In both cases the residency and immigration authorities of the emirate concerned then handle the entry permit and the residence visa.",
        ],
      },
      {
        heading: "Typical UAE sequence",
        bullets: [
          "Signed offer letter and employment contract in the form the authority requires",
          "Work permit approval obtained by the employer, and an entry permit for the employee",
          "Arrival in the UAE, or a change of status for someone already there lawfully",
          "Medical fitness test and biometrics for the Emirates ID",
          "Residence visa issued, after which family sponsorship can be considered if the employee meets the conditions",
        ],
      },
      {
        heading: "Attestation of Indian documents",
        body: [
          "For certain jobs, UAE authorities require degree certificates obtained abroad to be attested — authenticated in the country of issue by its foreign ministry (for India, after any preliminary steps that ministry requires) and then by the UAE embassy or consulate, with a further attestation in the UAE for some professions. Marriage and birth certificates can be attested in the same way when family members are sponsored.",
          "Attestation is the step that most often holds up a Gulf move, because it runs through several offices in sequence. We tell employees exactly which documents need it and start early.",
        ],
      },
      {
        heading: "Saudi Arabia and Qatar",
        body: [
          "Professional work visas for Saudi Arabia and Qatar also start with the employer in that country, but each country has its own procedure and neither mirrors the UAE's. The steps — the employer's approval, any verification of the worker's qualifications, pre-departure formalities and the residence permit — are set by each country's own labour and immigration authorities.",
          "Requirements in both countries are set by their authorities and are revised often, so we work from the current instructions issued to the employer for the specific case.",
        ],
      },
    ],
    help: [
      "Explaining the mainland, free-zone, Saudi or Qatar process that applies to the specific employer",
      "Degree, marriage and birth certificate attestation guidance and tracking",
      "Review of offer letters and personal documents for consistency before submission",
      "Coordination with the employer's HR or public relations officer, who submits the applications",
      "Guidance on sponsoring family members once the employee's residence is issued",
    ],
    documents: [
      "Passport with adequate remaining validity, and passport-size photographs to the required specification",
      "Signed offer letter or employment contract from the sponsoring employer",
      "Attested degree and professional qualification certificates",
      "Experience letters from previous employers",
      "Professional registration or licence, where the occupation is regulated",
      "Attested marriage and birth certificates for family sponsorship",
    ],
    faqs: [
      { question: "Can I get a UAE employment visa without a job offer?", answer: "The standard UAE work visa is applied for by the employer. NewVisa does not provide jobs or sponsors in the Gulf and is not a recruitment or manpower agency; our service is documentation support for professionals who already hold a genuine offer and for their employers." },
      { question: "Who applies for the work permit?", answer: "The employer. In the UAE a mainland employer applies through MOHRE and a free-zone company through its free-zone authority; in Saudi Arabia and Qatar through those countries' own systems. We assist with the employee's documents and attestation in India." },
      { question: "Are a work permit and a residence visa the same thing?", answer: "No. In the UAE the work permit authorises employment with the sponsoring company, while the residence visa authorises living in the country. Both are needed, and they are issued through different authorities." },
      { question: "Is the outcome guaranteed once the employer applies?", answer: "No. Approval rests with the labour and immigration authorities of the country concerned, and also depends on the medical and security checks they carry out." },
    ],
    sources: [SOURCES.uaeWorkPermits, SOURCES.uaeFreeZones, SOURCES.uaePreparing],
    related: ["/intra-company-transfer-visa", "/corporate-immigration/singapore-employment-pass"],
  },

  // ------------------------------------------------------------------ New Zealand
  {
    path: "/corporate-immigration/new-zealand-aewv",
    priority: 4,
    pipeline: "corporate",
    destination: "new-zealand",
    parent: "/corporate-immigration",
    label: "New Zealand Accredited Employer Work Visa",
    title: "New Zealand Accredited Employer Work Visa (AEWV) Help",
    description: "New Zealand Accredited Employer Work Visa assistance: employer accreditation, job check and work visa documentation for skilled employees from India.",
    h1: "New Zealand Accredited Employer Work Visa (AEWV)",
    intro: "The Accredited Employer Work Visa is New Zealand's main employer-sponsored work visa. The employer must be accredited and have the job checked by Immigration New Zealand before the worker can apply.",
    keywords: ["New Zealand Accredited Employer Work Visa", "New Zealand employer-sponsored work visa"],
    audience: [
      "New Zealand employers hiring a skilled worker from India",
      "Indian companies sending an employee to a related New Zealand business",
      "Skilled professionals holding a job offer from an accredited New Zealand employer",
    ],
    sections: [
      {
        heading: "The three gates",
        bullets: [
          "Employer accreditation — the business applies to Immigration New Zealand and shows it is genuine, compliant with employment and immigration law, and able to meet its commitments to migrant workers.",
          "Job check — the employer shows the specific role meets the pay and conditions requirements and, unless an exemption applies, that it was advertised to New Zealanders first.",
          "Work visa — the worker, invited by the employer through the online system, applies and shows identity, health, character and the skills and experience for the job.",
        ],
      },
      {
        heading: "What the worker needs to show",
        body: [
          "The worker's application ties back to the approved job check. Immigration New Zealand looks for evidence that the applicant has the qualifications or work experience the job requires, and for some roles a minimum standard of English. Occupations that need registration in New Zealand — many health, engineering and trades roles — also need that registration or eligibility for it.",
          "How long the visa is granted for, and whether a partner and children can be supported, depend on the skill level and pay of the role under the settings in force when the application is made.",
        ],
      },
      {
        heading: "Employer commitments",
        body: [
          "Accreditation is not a one-off formality. Accredited employers agree to give migrant workers settlement information and not to pass recruitment costs on to them. Accreditation has to be renewed and can be suspended or revoked.",
          "The AEWV is not limited to new recruits: where a group transfers an employee to a New Zealand entity that will employ them, that entity generally goes through the same accreditation and job-check process.",
        ],
      },
      {
        heading: "Looking beyond the first visa",
        body: [
          "The AEWV is a temporary visa tied to the employer, occupation and location stated on it. Some holders may later qualify for a residence pathway depending on their occupation and pay, under separate criteria that we can review once the role is confirmed.",
        ],
      },
    ],
    help: [
      "Explaining the accreditation, job check and visa stages to the employer and the worker",
      "Preparing the worker's qualification, experience and identity evidence against the job-check requirements",
      "Police certificate and medical examination guidance for applicants in India",
      "Coordination with the New Zealand employer, which applies for accreditation and the job check",
      "Applications for a partner and dependent children, where the role allows them",
    ],
    documents: [
      "Signed employment agreement and job offer from the accredited employer",
      ...ASSIGNEE_DOCUMENTS.filter((d) => !d.startsWith("Current employment contract") && !d.startsWith("Employer letter")),
      "Work experience letters matching the requirements stated in the job check",
      "Police clearance certificate and medical certificates, as requested",
      "Occupational registration, where the role requires it",
    ],
    faqs: [
      { question: "Can I apply for an AEWV before I have a job?", answer: "No. You need an offer from an accredited employer with an approved job check, and the employer sends you the request to apply. NewVisa is not a recruitment agency and does not arrange New Zealand job offers." },
      { question: "Who applies for accreditation and the job check?", answer: "The New Zealand employer. Those two stages are the employer's applications; we assist with documentation and coordination and with preparing the worker's own visa application material." },
      { question: "Can I change employers on an AEWV?", answer: "The visa carries conditions naming the employer, job and location. Changing any of them generally requires a variation of conditions or a new visa, which must be approved before you start the new role." },
      { question: "Does an approved job check mean my visa will be granted?", answer: "No. Immigration New Zealand assesses the worker's application separately, including skills, health and character, and makes the final decision." },
    ],
    sources: [SOURCES.nzAewv, SOURCES.nzAccreditation],
    lastReviewed: "2026-12-20",
    related: ["/intra-company-transfer-visa", "/corporate-immigration/australia-482-skills-in-demand"],
  },
];

export const P5_PAGES: LandingPage[] = [
  {
    path: "/evisa",
    priority: 5,
    pipeline: "evisa",
    label: "e-Visa & Travel Authorisation",
    title: "e-Visa from India — Online Travel Authorisation Help",
    description: "e-Visa and online travel authorisation assistance from India: we confirm whether an eVisa, ETA or regular visa applies to your passport and help you apply.",
    h1: "e-Visa & Online Travel Authorisation Assistance",
    intro: "Many countries now accept applications online — but 'online' covers several quite different systems, and which one applies to you depends on your passport. We check the official position for your trip and help you complete the right application.",
    keywords: [
      "e visa from India", "online visa application assistance", "electronic visa assistance", "eVisa application support", "online tourist visa",
      "international eVisa consultant", "eVisa documentation assistance", "eVisa form filling assistance", "eVisa application guidance",
      "business eVisa assistance", "electronic travel authorisation assistance", "online travel authorisation", "visa on arrival information and assistance",
      "UAE eVisa", "Saudi Arabia eVisa", "Qatar eVisa", "Oman eVisa", "Bahrain eVisa", "Turkey eVisa", "Sri Lanka ETA", "Thailand eVisa",
      "Malaysia eVisa", "Singapore eVisa", "Vietnam eVisa", "Cambodia eVisa", "Indonesia eVisa", "Kenya eTA", "Egypt eVisa", "Azerbaijan eVisa",
      "Georgia eVisa", "Armenia eVisa", "Uzbekistan eVisa", "Kazakhstan eVisa", "Japan eVisa", "South Korea K-ETA", "Australia ETA",
      "New Zealand NZeTA", "UK ETA", "USA ESTA", "Canada eTA", "European ETIAS (only when operational and applicable)",
    ],
    audience: [
      "Travellers from India who want to know whether their destination offers an online visa for their passport",
      "Families and groups who want their online applications completed consistently and checked before submission",
      "Business travellers who need the right category of electronic visa for meetings or events",
      "Residents of India holding a foreign passport, whose options may differ from those of Indian passport holders",
    ],
    sections: [
      {
        heading: "Five systems that are often confused",
        bullets: [
          "eVisa — a visa applied for and issued electronically. It is still a visa: you submit documents, the authority assesses you, and it can be refused.",
          "Electronic travel authorisation (ETA / eTA) — a lighter pre-travel clearance, generally for nationals who do not need a visa for that country. Each country's scheme has its own name and rules.",
          "ESTA, K-ETA and NZeTA — the United States, South Korean and New Zealand versions of a travel authorisation, each built mainly around that country's visa-waiver arrangements.",
          "Visa on arrival — permission issued at the border to eligible nationalities, sometimes with a pre-registration step. It is not the same as an eVisa and should not be assumed.",
          "A regular visa applied for online — many countries take their standard visitor visa application through an online portal, followed by biometrics or an interview. Applying online does not make it an eVisa.",
        ],
      },
      {
        heading: "Eligibility depends on your passport",
        body: [
          "Whether you can use any of these systems is decided by the destination country, and it turns mainly on your passport nationality — then on where you live, why you are travelling, how you will enter and sometimes which other visas you hold.",
          "Indian passport holders should be especially careful here. Many travel authorisations, including the USA's ESTA, Canada's eTA, Australia's ETA and the UK's ETA, are open only to the nationalities each country lists as eligible — broadly, those it treats as visa-exempt. India is not currently on those lists, so Indian passport holders need to apply for a regular visa instead. An authorisation obtained on the wrong basis, or from a website that was never the official one, will not get you on the flight.",
          "Some destinations do offer electronic visas or visa on arrival to Indian nationals, but the lists, conditions and entry points change. We do not publish a fixed list; we confirm current availability from the official portal for your passport and purpose before you pay for anything.",
        ],
      },
      {
        heading: "ETIAS and other upcoming schemes",
        body: [
          "The European Travel Information and Authorisation System (ETIAS) is frequently advertised as a new requirement for Europe. The EU states that it is not yet in operation and that no applications are being collected. Once operational, it will apply to travellers who are visa-exempt for the European countries that require it. Travellers who need a Schengen visa — which includes Indian passport holders — will continue to apply for the visa and will not use ETIAS in its place.",
        ],
      },
      {
        heading: "Beware of look-alike websites",
        body: [
          "Searches for eVisas and travel authorisations are crowded with unofficial sites designed to resemble government portals. Some charge several times the official fee; some collect passport details and issue nothing. Always check the web address against the one the destination government publishes.",
          "To be clear about our own position: NewVisa is a private assistance service, not an official visa portal, embassy or government body. Where you use our help, we charge a service fee for it, shown separately from any government fee, and you remain free to apply directly on the official portal yourself.",
        ],
      },
    ],
    help: [
      "Confirming from the official source whether an eVisa, a travel authorisation, visa on arrival or a regular visa applies to your passport and purpose",
      "Completing the online form accurately so that it matches your passport and travel plans",
      "Preparing photographs and supporting documents to the portal's specification",
      "Submitting through the official portal and sharing the acknowledgement and outcome with you",
      "Redirecting you to our regular visa service where no electronic option is open to you",
    ],
    documents: [
      "Passport valid for the period the destination requires, with a clear scan of the details page",
      "Recent digital photograph to the portal's specification",
      "Travel dates, entry point and accommodation or host details",
      "Supporting documents the portal asks for, such as return tickets, proof of funds or an invitation letter for business travel",
      "Details of any residence permit or valid visa for another country, where it affects eligibility",
    ],
    faqs: [
      { question: "Can Indian passport holders apply for ESTA, the Canada eTA or the Australia ETA?", answer: "No, not on an Indian passport alone. Those authorisations are for the nationalities each country lists as eligible, and India is not currently on those lists, so Indian passport holders apply for the regular visitor visa. We check the official rules for your exact circumstances before advising." },
      { question: "Is an eVisa the same as visa on arrival?", answer: "No. An eVisa is applied for and decided before you travel. Visa on arrival is issued at the border to eligible travellers. Some countries offer one, both or neither to a given nationality, and the conditions are different for each." },
      { question: "Is NewVisa an official eVisa website?", answer: "No. We are a private company providing application assistance. Government fees are set by and paid to the destination authority; our service fee is separate and is disclosed to you before we start." },
      { question: "Is an eVisa or travel authorisation approved automatically?", answer: "No. Each application is assessed by the destination country's authority, which can ask for more information or refuse. An approved authorisation also does not guarantee entry — the final decision is made by the border officer on arrival." },
    ],
    sources: [
      { label: "U.S. Customs and Border Protection — Official ESTA application", url: "https://esta.cbp.dhs.gov" },
      { label: "U.S. Customs and Border Protection — Electronic System for Travel Authorization (ESTA)", url: "https://www.cbp.gov/travel/international-visitors/esta" },
      { label: "IRCC — Electronic Travel Authorization (eTA)", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html" },
      { label: "IRCC — eTA: eligible visa-required countries", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/eligibility/eta-x.html" },
      { label: "Department of Home Affairs — Electronic Travel Authority (subclass 601)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601" },
      { label: "Immigration New Zealand — NZeTA", url: "https://www.immigration.govt.nz/visas/new-zealand-electronic-travel-authority-nzeta/" },
      { label: "Republic of Korea — K-ETA official site", url: "https://www.k-eta.go.kr" },
      { label: "European Union — ETIAS: who should apply", url: "https://travel-europe.europa.eu/en/etias/about-etias/who-should-apply" },
      { label: "GOV.UK — Get an electronic travel authorisation (ETA) to visit the UK", url: "https://www.gov.uk/eta" },
    ],
    lastReviewed: "2026-12-20",
    related: ["/tourist-visa"],
  },
];
