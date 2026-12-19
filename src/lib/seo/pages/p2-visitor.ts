import type { LandingPage } from "../types";

/**
 * P2 — Tourist & visitor visas (brief §3).
 * Hub plus USA, UK, Australia, Canada, New Zealand and Schengen pages.
 * Other supported destinations are handled on enquiry from the hub; they do
 * not have pages of their own.
 *
 * Copy is deliberately general: no fees, processing times, validity periods or
 * financial thresholds. NewVisa assists with visa applications only — it does
 * not sell travel products. Check each page against its `sources` and set
 * `lastReviewed` before it is published.
 */

const VISITOR_DOCUMENTS = [
  "Passport, including previous passports showing your travel history",
  "Photographs in the format the authority specifies",
  "Proof of employment, business ownership or studies in India",
  "Bank statements and income tax returns showing how the trip is funded",
  "A travel plan with your intended dates and the places you will visit",
  "Evidence of family and other ties to India",
];

const SIBLINGS = {
  usa: "/tourist-visa/usa",
  uk: "/tourist-visa/uk",
  australia: "/tourist-visa/australia",
  canada: "/tourist-visa/canada",
  newZealand: "/tourist-visa/new-zealand",
  schengen: "/tourist-visa/schengen",
};

const SOURCES = {
  usVisitor: { label: "USAGov — How to apply for or renew a U.S. tourist visa", url: "https://www.usa.gov/tourist-visa" },
  ukVisitor: { label: "GOV.UK — Visit the UK as a Standard Visitor", url: "https://www.gov.uk/standard-visitor" },
  euVisaPolicy: { label: "European Commission — Applying for a Schengen visa", url: "https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/applying-schengen-visa_en" },
};

export const P2_PAGES: LandingPage[] = [
  // ------------------------------------------------------------------ Hub
  {
    path: "/tourist-visa",
    priority: 2,
    pipeline: "visitor",
    label: "Tourist & Visitor Visas",
    title: "Tourist Visa from India — Visitor Visa Assistance",
    description: "Tourist and visitor visa assistance from India for the USA, UK, Canada, Australia, New Zealand and Schengen: profile review, documents, forms and refusal help.",
    h1: "Tourist & Visitor Visa Assistance from India",
    intro: "A visitor visa is decided on paper, and sometimes in a short interview, by an officer who has never met you. We help you present a complete and truthful application for a holiday, a family visit or a short business trip.",
    keywords: [
      "tourist visa from India", "visitor visa assistance", "visa assistance services", "visa application support", "visa documentation services",
      "visa application checklist", "visa form filling assistance", "visa document review", "visa refusal documentation assistance",
      "visa assistance for families", "visa application preparation",
    ],
    audience: [
      "Indian residents planning a holiday, a visit to family or friends, or a short business trip abroad",
      "Families and groups applying together",
      "First-time travellers with little or no international travel history",
      "Applicants who have been refused before and want to understand why before applying again",
    ],
    sections: [
      {
        heading: "How visitor visas work",
        body: [
          "Every country runs its own visitor visa system, but the logic is broadly the same. You apply to that country's immigration authority, embassy or consulate — usually online or through its appointed application centre — give biometrics where required, and submit documents that support what you have declared. Some countries also interview applicants.",
          "A visitor visa allows a temporary stay for tourism, visiting family or friends, or limited business activities such as meetings. It does not allow you to take up employment or settle, and the conditions attached to it are set by the issuing authority.",
        ],
      },
      {
        heading: "What consular officers look at",
        bullets: [
          "Purpose — whether the reason for the trip is clear, credible and consistent across your form, documents and answers.",
          "Ties to India — your job or business, family, property and other commitments that show you will return.",
          "Funds — whether the trip is affordable from your genuine, explainable income and savings, or from a sponsor who can show the same.",
          "Travel history — previous visas and whether you complied with their conditions, along with any earlier refusals.",
        ],
      },
      {
        heading: "Destinations we assist with",
        body: [
          "We have dedicated guidance for the United States, the United Kingdom, Australia, Canada, New Zealand and the Schengen area. Each has its own form, document expectations and decision process, so we prepare each application for that country specifically instead of reusing one file.",
          "We also assist with visitor visa applications for other destinations on enquiry, including Japan, South Korea, Singapore, Malaysia, Thailand, Vietnam, the UAE (Dubai), Turkey and South Africa. Tell us where you are travelling and we will confirm whether we can support it and what the current requirements are.",
        ],
      },
      {
        heading: "If you have been refused before",
        body: [
          "A refusal does not bar you from applying again, but applying again with the same file usually produces the same result. We read the refusal notice, compare it with what you submitted, and tell you honestly whether anything material has changed or can be better evidenced.",
          "Previous refusals must always be declared where the form asks. Hiding one is treated far more seriously than the refusal itself.",
        ],
      },
    ],
    help: [
      "Profile review covering purpose, ties, funds and travel history before you apply",
      "A document checklist prepared for your destination and circumstances",
      "Application form filling and review for accuracy and consistency",
      "Cover letters, sponsor letters and explanations for anything unusual in your file",
      "Appointment booking guidance, interview preparation where the country interviews, and refusal review",
    ],
    documents: VISITOR_DOCUMENTS,
    faqs: [
      { question: "Which country's tourist visa is easiest to get from India?", answer: "There is no easy or difficult country in general. Each authority assesses your own purpose, ties, finances and travel history, so the same applicant can be straightforward for one destination and need more preparation for another." },
      { question: "Can NewVisa guarantee my visa will be approved?", answer: "No. Every visitor visa is decided only by the government authority of the country you are applying to, on your individual circumstances. NewVisa is a private consultancy; we help you submit an accurate, complete and well-organised application." },
      { question: "Do I need to show a fixed bank balance?", answer: "Most authorities do not publish a single figure for visitors. They look at whether your funds are genuine, consistent with your income and enough for the trip you describe. We confirm the current requirement for your destination." },
      { question: "Should I book my travel before I apply?", answer: "Requirements differ by country. Many authorities advise applicants not to make non-refundable travel commitments until a visa has been issued. We tell you what your destination actually asks for." },
    ],
    sources: [SOURCES.usVisitor, SOURCES.ukVisitor, SOURCES.euVisaPolicy],
    lastReviewed: "2026-12-20",
    related: ["/evisa"],
  },

  // ------------------------------------------------------------------ USA
  {
    path: SIBLINGS.usa,
    priority: 2,
    pipeline: "visitor",
    destination: "usa",
    parent: "/tourist-visa",
    label: "USA Tourist Visa (B1/B2)",
    title: "USA Tourist Visa from India — B1/B2 Visa Assistance",
    description: "USA B1/B2 visitor visa assistance from India: DS-160 form filling, appointment booking guidance, interview preparation and reapplication after a 214(b) refusal.",
    h1: "USA B1/B2 Visitor Visa Assistance",
    intro: "The United States issues the B-1 visa for business visitors and the B-2 visa for tourism and family visits, usually together as a B1/B2 visa. The decision is normally made at a short interview, so the form and your preparation both matter.",
    keywords: [
      "USA tourist visa from India", "USA visitor visa", "USA B1 B2 visa", "B1 B2 visa assistance", "USA visa application assistance",
      "USA visitor visa documentation", "USA family visit visa", "USA business visitor visa", "DS-160 assistance",
      "USA visa appointment guidance", "USA visa interview preparation", "USA visa refusal assistance",
    ],
    audience: [
      "Tourists and people visiting children, relatives or friends in the United States",
      "Business visitors attending meetings, conferences or negotiations",
      "Parents travelling for a graduation, a wedding or the birth of a grandchild",
      "Applicants refused under section 214(b) who are considering a fresh application",
    ],
    sections: [
      {
        heading: "B-1 and B-2: what each covers",
        bullets: [
          "B-1 (business visitor) — activities such as consulting with business associates, attending a conference or convention, or negotiating a contract. It is not a work visa.",
          "B-2 (tourism and visits) — holidays, visiting family and friends, medical treatment and similar personal travel.",
          "B1/B2 — the combined visa, covering both kinds of visit.",
        ],
      },
      {
        heading: "The application sequence",
        body: [
          "You complete the DS-160 online non-immigrant visa application, create a profile on the official appointment system, and schedule the appointments the US mission in India requires. The consular officer makes the decision after the interview, where one is required.",
          "The DS-160 is the foundation of the case. You alone are responsible for the accuracy of what it says, and answers about your employment, income, travel history, relatives in the United States and previous refusals must match what you say in person. We fill and review the form with you line by line before it is submitted.",
        ],
      },
      {
        heading: "Preparing for the visa interview",
        body: [
          "A US visitor visa is not primarily a document-based decision, and documents alone cannot establish your intentions. What counts is whether you can explain, clearly and truthfully, why you are travelling, who is paying, what you do in India and why you will come back.",
          "Our interview preparation is a practice conversation built around your own DS-160 — not memorised answers. The US Embassy in India itself warns that applicants who memorise coached answers lose credibility with the officer.",
        ],
      },
      {
        heading: "Refusal under section 214(b)",
        body: [
          "Visitor visa refusals are commonly made under section 214(b) of the US Immigration and Nationality Act. It means the officer was not satisfied that you qualify for the visa or that your ties outside the United States are strong enough to overcome the law's presumption that an applicant intends to immigrate.",
          "A 214(b) refusal is not permanent, but it cannot be appealed; the way forward is a new application. We review what was declared and what was asked, and advise whether your circumstances have changed enough to make reapplying worthwhile.",
        ],
      },
    ],
    help: [
      "Profile review against the factors a US consular officer weighs",
      "DS-160 form filling and accuracy review",
      "Guidance on creating your profile and booking appointments on the official scheduling system",
      "One-to-one interview preparation based on your own application",
      "Refusal review and documentation for a fresh application",
    ],
    documents: [
      ...VISITOR_DOCUMENTS,
      "DS-160 confirmation page and appointment confirmation",
      "Invitation letter or event details, for family or business visits",
    ],
    faqs: [
      { question: "Can NewVisa get me an earlier US visa appointment?", answer: "No. Appointment availability is controlled entirely by the US Embassy and Consulates and their official scheduling system. We guide you through booking and explain the options the system itself offers, but nobody outside the US mission can create or guarantee a slot." },
      { question: "Is the interview compulsory?", answer: "The process normally includes an interview at the US Embassy or a Consulate. The US Department of State sets the rules on who may qualify for an interview waiver, and they change from time to time, so we check the current position for your age and visa history." },
      { question: "How soon can I reapply after a 214(b) refusal?", answer: "The US Embassy in India says a 214(b) refusal is not permanent and that you may reapply if you have new information or your circumstances have changed significantly. It also notes that applicants who present identical information rarely get a different result." },
      { question: "Who decides whether I get the visa?", answer: "Only the consular officer of the US Department of State. NewVisa is an independent consultancy with no connection to the US Government; we help with the form, the documents and your preparation." },
    ],
    sources: [
      SOURCES.usVisitor,
      { label: "U.S. Embassy & Consulates in India — Visas", url: "https://in.usembassy.gov/visas/" },
      { label: "U.S. Embassy & Consulates in India — Case status and 214(b) refusals", url: "https://in.usembassy.gov/check-your-case-status/" },
      { label: "U.S. Embassy & Consulates in India — Visa consultants", url: "https://in.usembassy.gov/visa-consultants/" },
      { label: "USCIS — B-1 Temporary Business Visitor", url: "https://www.uscis.gov/working-in-the-united-states/temporary-visitors-for-business/b-1-temporary-business-visitor" },
    ],
    lastReviewed: "2026-12-20",
    related: [SIBLINGS.canada, SIBLINGS.uk],
  },

  // ------------------------------------------------------------------ UK
  {
    path: SIBLINGS.uk,
    priority: 2,
    pipeline: "visitor",
    destination: "uk",
    parent: "/tourist-visa",
    label: "UK Standard Visitor Visa",
    title: "UK Visitor Visa from India — Standard Visitor Visa Help",
    description: "UK Standard Visitor visa assistance from India for tourism, family and business visits: online form help, document checklist, cover letter and refusal review.",
    h1: "UK Standard Visitor Visa Assistance",
    intro: "Tourists, family visitors and business visitors from India all apply for the same visa — the UK Standard Visitor visa. It is decided on the online application and the evidence you provide, so the file has to speak for you.",
    keywords: [
      "UK visitor visa from India", "UK tourist visa", "UK Standard Visitor visa", "UK family visit visa", "UK business visitor visa",
      "UK visitor visa application assistance", "UK visa documentation", "UK visitor visa checklist", "UK visa form assistance", "UK refusal assistance",
    ],
    audience: [
      "Holidaymakers and people visiting relatives or friends in the UK",
      "Business visitors attending meetings, training or trade events",
      "Parents visiting children who study or work in the UK",
      "Applicants with a previous UK refusal who want it reviewed before reapplying",
    ],
    sections: [
      {
        heading: "One visa, several purposes",
        body: [
          "The Standard Visitor route covers tourism, visits to family and friends, and permitted business activities, so searches for a 'UK tourist visa', 'family visit visa' or 'business visitor visa' all lead to the same route. What changes is the evidence: a family visit needs details of your host and their status in the UK, while a business visit needs to show activities that visitors are permitted to carry out.",
          "Visitors cannot take employment in the UK or live there through frequent or successive visits. The permitted activities are listed in the Immigration Rules, and we check your plans against them before you apply.",
        ],
      },
      {
        heading: "What UK Visas and Immigration must be satisfied of",
        bullets: [
          "You are a genuine visitor who will leave the UK at the end of your visit",
          "You can support yourself and pay for your return journey without working or relying on public funds",
          "Any sponsor paying for the trip has a genuine relationship with you and can afford to do so",
          "Your circumstances in India — work, family and finances — are as you have described them",
        ],
      },
      {
        heading: "Application and documentation",
        body: [
          "The application is made online on GOV.UK, followed by a biometric appointment at a visa application centre in India. The decision is made by UK Visas and Immigration (UKVI), part of the Home Office, not by the application centre.",
          "UK refusals often turn on finances that are not explained: large recent deposits, income that does not match bank credits, or a sponsor whose own documents are missing. We reconcile your bank statements, salary slips and tax returns before submission and prepare a cover letter that explains anything an officer might question.",
        ],
      },
      {
        heading: "After a UK visitor visa refusal",
        body: [
          "The refusal notice sets out the reasons for the decision. There is generally no right of appeal against a visit visa refusal, so the practical route is a new application that deals with each reason directly.",
          "We go through the notice with you and tell you plainly whether the concerns can be answered with better evidence.",
        ],
      },
    ],
    help: [
      "Assessment of your visit plans against the permitted visitor activities",
      "Online application form assistance and review",
      "A personalised UK visitor visa checklist, including sponsor documents",
      "Cover letter drafting and reconciliation of financial evidence",
      "Refusal notice review and reapplication documentation",
    ],
    documents: [
      ...VISITOR_DOCUMENTS,
      "Host's invitation letter, proof of their UK immigration status and address, for family visits",
      "Letter from your employer or the UK business you are visiting, for business visits",
    ],
    faqs: [
      { question: "Is there a separate UK tourist visa and family visit visa?", answer: "No. Both are applications for the Standard Visitor visa. You state the main purpose of your visit in the form and provide evidence that fits it." },
      { question: "Will I be interviewed?", answer: "GOV.UK describes an online application followed by an appointment at a visa application centre; it does not describe a routine interview, although UKVI can ask for more information. That is why the written application and supporting evidence need to be complete." },
      { question: "Can I apply for a longer-validity visitor visa?", answer: "UKVI offers long-term Standard Visitor visas for people who need to visit regularly. Whether to grant one, and for how long, is at UKVI's discretion, and it can issue a shorter visa than the one applied for." },
      { question: "Is NewVisa part of UKVI or the visa application centre?", answer: "No. NewVisa is a private consultancy. Applications are decided solely by UK Visas and Immigration, and the outcome depends on your own circumstances and evidence." },
    ],
    sources: [SOURCES.ukVisitor, { label: "GOV.UK — Immigration Rules Appendix V: Visitor", url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-v-visitor" }],
    lastReviewed: "2026-12-20",
    related: [SIBLINGS.schengen, SIBLINGS.usa],
  },

  // ------------------------------------------------------------------ Australia
  {
    path: SIBLINGS.australia,
    priority: 2,
    pipeline: "visitor",
    destination: "australia",
    parent: "/tourist-visa",
    label: "Australia Visitor Visa (Subclass 600)",
    title: "Australia Tourist Visa — Visitor Visa Subclass 600 Help",
    description: "Australia visitor visa (subclass 600) assistance from India: choosing the tourist, business visitor or sponsored family stream, documents and application.",
    h1: "Australia Visitor Visa (Subclass 600) from India",
    intro: "Indian passport holders visiting Australia for a holiday, to see family or for short business activities usually apply for the Visitor visa (subclass 600). Choosing the correct stream is the first decision, and it shapes the evidence you need.",
    keywords: [
      "Australia tourist visa", "Australia visitor visa subclass 600", "Australia visitor visa from India", "Australia family visitor visa",
      "Australia business visitor visa", "Australia visitor visa documentation", "Australia visitor visa application assistance",
    ],
    audience: [
      "Tourists and people visiting family or friends in Australia",
      "Parents visiting children who are studying, working or settled in Australia",
      "Business visitors attending meetings, conferences or exploratory discussions",
    ],
    sections: [
      {
        heading: "Subclass 600 streams relevant to Indian applicants",
        bullets: [
          "Tourist stream — for holidays, recreation and visiting family or friends, applied for from outside Australia.",
          "Business Visitor stream — for short business visits such as general business enquiries, contract negotiations, conferences and trade fairs. It does not permit working for a business or organisation in Australia or selling goods and services directly to the public.",
          "Sponsored Family stream — for visiting family where an eligible relative in Australia formally sponsors you. The Department may ask the sponsor to lodge a security bond.",
        ],
      },
      {
        heading: "The genuine visitor requirement",
        body: [
          "The Department of Home Affairs must be satisfied that you genuinely intend to stay temporarily. Officers weigh your personal circumstances in India, your reasons for visiting, your immigration history and anything else relevant to whether you will comply with the visa and leave when it ends.",
          "You also need to show access to enough money for your stay and meet Australia's health and character requirements. Depending on your age, length of stay and circumstances, a health examination or biometrics may be requested after you apply.",
        ],
      },
      {
        heading: "How the application is made",
        body: [
          "Applications are lodged online through ImmiAccount with scanned supporting documents. Because the application is assessed on what you provide, documents should be complete, legible and logically ordered, with a short statement explaining your visit and your reasons to return.",
          "Visa conditions are set case by case. Some visitor visas are granted with a condition that prevents a further visa application while you are in Australia, which matters if family plans may change. We explain the conditions on a grant so that you understand them before you travel.",
        ],
      },
    ],
    help: [
      "Advice on which subclass 600 stream fits your visit",
      "ImmiAccount application preparation and form review",
      "Document checklist for the applicant and, where relevant, the Australian sponsor or host",
      "A statement of purpose covering your visit and your ties to India",
      "Review of a previous refusal before a new application",
    ],
    documents: [
      ...VISITOR_DOCUMENTS,
      "Invitation letter and proof of the host's status in Australia, for family visits",
      "Letter from your employer and the Australian organisation you are meeting, for business visits",
    ],
    faqs: [
      { question: "Which stream should I use to visit my son or daughter in Australia?", answer: "Most family visitors apply under the Tourist stream with an invitation from their relative. The Sponsored Family stream involves formal sponsorship and has its own rules. We compare both against your situation before you apply." },
      { question: "Can I work on an Australian visitor visa?", answer: "No. The subclass 600 visa does not allow work. The Business Visitor stream covers limited business visitor activities only, which are defined by the Department of Home Affairs." },
      { question: "How long can I stay?", answer: "The stay period and the number of entries are decided by the Department for each grant and stated on the visa. We do not quote a standard period because it depends on your application and circumstances." },
      { question: "Does NewVisa decide or influence the outcome?", answer: "No. The Department of Home Affairs alone decides every application. NewVisa is a private consultancy that helps you lodge an accurate and well-documented application; approval cannot be guaranteed by anyone." },
    ],
    sources: [{ label: "Department of Home Affairs — Visitor visa (subclass 600)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600" }],
    lastReviewed: "2026-12-20",
    related: [SIBLINGS.newZealand, SIBLINGS.canada],
  },

  // ------------------------------------------------------------------ Canada
  {
    path: SIBLINGS.canada,
    priority: 2,
    pipeline: "visitor",
    destination: "canada",
    parent: "/tourist-visa",
    label: "Canada Visitor Visa (TRV)",
    title: "Canada Visitor Visa from India — TRV & Super Visa Help",
    description: "Canada visitor visa (TRV) and Super Visa assistance from India: purpose-of-visit letter, family invitation documents, proof of funds and application help.",
    h1: "Canada Visitor Visa & Super Visa Assistance",
    intro: "Canada's visitor visa is officially called a Temporary Resident Visa (TRV). Parents and grandparents of Canadian citizens and permanent residents may also qualify for the Super Visa, which is designed for longer family stays.",
    keywords: [
      "Canada visitor visa", "Canada tourist visa from India", "Canada TRV", "Canada temporary resident visa", "Canada family visit visa",
      "Canada visitor visa documentation", "Canada visitor visa assistance", "Canada visitor visa checklist", "Canada Super Visa assistance",
    ],
    audience: [
      "Tourists and people visiting relatives or friends in Canada",
      "Parents and grandparents of Canadian citizens or permanent residents",
      "Business visitors attending meetings, conferences or site visits",
      "Applicants whose earlier Canadian visitor application was refused",
    ],
    sections: [
      {
        heading: "Visitor visa (Temporary Resident Visa)",
        body: [
          "The TRV is the document placed in your passport that lets you travel to Canada as a visitor. It is applied for online with Immigration, Refugees and Citizenship Canada (IRCC), and most applicants then give biometrics at a visa application centre.",
          "A visa allows you to travel to a Canadian port of entry. The border services officer there decides whether to admit you and how long you may remain on that visit.",
        ],
      },
      {
        heading: "What IRCC officers assess",
        bullets: [
          "Whether you will leave Canada at the end of your authorised stay",
          "Your ties to India, including employment, family and assets",
          "Whether your funds are sufficient and their source is clear",
          "The purpose of the visit and, for family visits, the status and circumstances of your host in Canada",
          "Your travel and immigration history, including any earlier refusals for Canada or other countries",
        ],
      },
      {
        heading: "Super Visa for parents and grandparents",
        body: [
          "The Super Visa is a separate option for parents and grandparents of Canadian citizens and permanent residents. It allows much longer stays on each entry than an ordinary visit, and in return it carries extra requirements.",
          "The child or grandchild in Canada must write and sign a letter of invitation and show income at or above the minimum IRCC sets for their family size. The applicant needs private medical insurance that meets IRCC's conditions and must complete an immigration medical examination. We confirm the current income and insurance requirements from IRCC before the file is prepared.",
        ],
      },
      {
        heading: "Why purpose-of-visit letters matter for Canada",
        body: [
          "Canadian visitor refusals are typically issued with brief standard reasons — for example that the officer was not satisfied about the purpose of the visit, your finances or your ties outside Canada. A clear letter that explains the trip, who is funding it and what brings you back to India answers those concerns in advance.",
          "If you have been refused, we review the refusal letter and, where it helps, guide you on requesting the officer's notes so that a new application addresses the real concern.",
        ],
      },
    ],
    help: [
      "Advice on whether a visitor visa or the Super Visa suits your family's plans",
      "IRCC online application form filling and review",
      "A Canada visitor visa checklist covering applicant and host documents",
      "Purpose-of-visit and invitation letter drafting guidance",
      "Refusal review and reapplication documentation",
    ],
    documents: [
      ...VISITOR_DOCUMENTS,
      "Letter of invitation from your host in Canada with proof of their status",
      "For the Super Visa: the host's proof of income, and the applicant's medical insurance policy and medical examination",
    ],
    faqs: [
      { question: "What is the difference between a visitor visa and a Super Visa?", answer: "Both let you visit Canada temporarily. The Super Visa is only for parents and grandparents of Canadian citizens and permanent residents, permits longer stays per entry, and requires the host to meet an income requirement and the applicant to hold qualifying medical insurance." },
      { question: "Do I need an invitation letter to visit family in Canada?", answer: "IRCC does not require one in every case, but for a family visit a letter of invitation with the host's status and financial documents is strong supporting evidence. It does not guarantee a visa." },
      { question: "Is the visa valid until my passport expires?", answer: "IRCC decides the validity and whether a visa is single or multiple entry. Validity cannot extend beyond the passport, but the officer may issue a shorter visa, so we do not promise a particular period." },
      { question: "Who makes the decision on my application?", answer: "An IRCC officer. NewVisa is a private consultancy, not part of the Government of Canada or a visa application centre, and cannot guarantee approval. Our role is to help you present an accurate and complete application." },
    ],
    sources: [
      { label: "IRCC — Visit Canada", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html" },
      { label: "IRCC — Super visa for parents and grandparents", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/parent-grandparent-super-visa.html" },
    ],
    lastReviewed: "2026-12-20",
    related: [SIBLINGS.usa, SIBLINGS.australia],
  },

  // ------------------------------------------------------------------ New Zealand
  {
    path: SIBLINGS.newZealand,
    priority: 2,
    pipeline: "visitor",
    destination: "new-zealand",
    parent: "/tourist-visa",
    label: "New Zealand Visitor Visa",
    title: "New Zealand Visitor Visa — Tourist Visa from India",
    description: "New Zealand visitor visa assistance from India for tourists and family visitors: online application help, funds and ties evidence, and document preparation.",
    h1: "New Zealand Visitor Visa from India",
    intro: "Indian passport holders travelling to New Zealand for a holiday or to see family generally need a Visitor Visa from Immigration New Zealand. The application is made online and decided on the evidence you upload.",
    keywords: [
      "New Zealand visitor visa", "New Zealand tourist visa from India", "New Zealand family visitor visa",
      "New Zealand visitor visa documentation", "New Zealand visitor visa application assistance",
    ],
    audience: [
      "Tourists planning a holiday in New Zealand",
      "People visiting children, relatives or friends who live, work or study there",
      "Families and small groups who want their applications prepared consistently",
    ],
    sections: [
      {
        heading: "What Immigration New Zealand expects from a visitor",
        bullets: [
          "A genuine intention to visit temporarily, for a lawful purpose such as tourism or seeing family",
          "Enough money to support yourself during the stay, or an acceptable sponsor",
          "Evidence that you will leave, such as onward travel arrangements or the means to make them",
          "Good health and good character, with medical or police certificates where the length of stay or your circumstances require them",
        ],
      },
      {
        heading: "Visiting family in New Zealand",
        body: [
          "Family visitors apply for the same Visitor Visa as tourists, supported by details of the relative they are visiting. Where a family member or friend in New Zealand is covering your costs, Immigration New Zealand has a sponsorship process with its own form and eligibility rules for the sponsor.",
          "Immigration New Zealand also offers a dedicated visitor visa for parents and grandparents of New Zealand citizens and residents. Its conditions are specific, so we check the current criteria before recommending it over a standard Visitor Visa.",
        ],
      },
      {
        heading: "Making the application",
        body: [
          "You apply through Immigration New Zealand's online system and upload scanned documents. After you apply, Immigration New Zealand may contact you for further information, such as medical or police certificates.",
          "Applications that travel well are the ones where the story is consistent: employment and leave letters that match the travel dates, bank statements that match declared income, and a clear explanation of who you are visiting and why. We organise the file so that an officer can follow it without having to ask.",
        ],
      },
    ],
    help: [
      "Profile review against Immigration New Zealand's visitor requirements",
      "Online application form filling and review",
      "Document checklist for you and, where relevant, your sponsor or host",
      "Cover letter explaining your visit, funding and reasons to return to India",
    ],
    documents: [
      ...VISITOR_DOCUMENTS,
      "Invitation letter and proof of your host's status in New Zealand, for family visits",
      "Sponsorship form and sponsor's evidence, if someone in New Zealand is funding the trip",
    ],
    faqs: [
      { question: "Can Indian citizens travel on an NZeTA instead of a visa?", answer: "The NZeTA is for travellers from visa-waiver countries and certain other groups defined by Immigration New Zealand. Indian passport holders generally need to apply for a Visitor Visa. We confirm the correct option for your passport and circumstances." },
      { question: "Can I visit Australia on the same trip?", answer: "Australia and New Zealand are separate countries with separate visa systems. A New Zealand Visitor Visa does not allow entry to Australia, so you would need the appropriate Australian visa as well." },
      { question: "Will my visa allow more than one entry?", answer: "Immigration New Zealand decides the entry conditions and the length of stay for each visa, and states them on the grant. We explain the conditions you receive rather than promise a particular outcome." },
      { question: "Does applying through NewVisa improve my chances of approval?", answer: "We help you submit a complete, accurate and clearly presented application, which avoids preventable problems. The decision itself is made only by Immigration New Zealand on your own circumstances, and no consultancy can guarantee it." },
    ],
    sources: [
      { label: "Immigration New Zealand — Visitor Visa", url: "https://www.immigration.govt.nz/visas/visitor-visa/" },
      { label: "Immigration New Zealand — Parent and Grandparent Visitor Visa", url: "https://www.immigration.govt.nz/visas/parent-and-grandparent-visitor-visa/" },
      { label: "Immigration New Zealand — Visa waiver countries and territories", url: "https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/" },
    ],
    lastReviewed: "2026-12-20",
    related: [SIBLINGS.australia, SIBLINGS.uk],
  },

  // ------------------------------------------------------------------ Schengen
  {
    path: SIBLINGS.schengen,
    priority: 2,
    pipeline: "visitor",
    destination: "europe",
    parent: "/tourist-visa",
    label: "Schengen Visa",
    title: "Schengen Tourist Visa from India — Schengen Visa Help",
    description: "Schengen visa assistance from India: which country to apply to, appointment guidance, documents for tourist, family and business visits, and refusal help.",
    h1: "Schengen Visa Assistance for Europe Travel",
    intro: "A single short-stay Schengen visa lets you travel across the Schengen area on one trip. The questions that trip applicants up are which country to apply to, how to plan around appointments and how to document the itinerary.",
    keywords: [
      "Schengen tourist visa from India", "Schengen visitor visa", "Schengen visa assistance", "Schengen visa documentation", "Schengen family visit visa",
      "Schengen business visa", "Schengen visa appointment guidance", "Europe tourist visa", "multiple entry Schengen visa", "Schengen refusal assistance",
    ],
    audience: [
      "Tourists visiting one or several European countries on a single trip",
      "People visiting family or friends who live in a Schengen country",
      "Business travellers attending meetings, trade fairs or conferences in Europe",
      "Frequent travellers hoping to qualify for a multiple-entry visa",
    ],
    sections: [
      {
        heading: "What the Schengen visa covers",
        body: [
          "The uniform short-stay visa (type C) is issued by one Schengen state and is generally valid for travel throughout the Schengen area, for tourism, family visits and business trips within the maximum stay the Schengen rules allow. The area includes, among others, France, Germany, Italy, Spain, the Netherlands, Switzerland, Austria, Belgium, Portugal, Greece, Sweden, Norway, Denmark, Finland, Poland, the Czech Republic and Hungary.",
          "Ireland is not part of the Schengen area and runs its own national visa system, so a Schengen visa is not valid for Ireland. The United Kingdom is likewise separate and requires a UK visa. If your trip includes either country, you need to plan separate applications.",
        ],
      },
      {
        heading: "Which country do you apply to?",
        bullets: [
          "One country only — apply to that country's consulate.",
          "Several countries — apply to the country that is your main destination, which is where you will spend the longest time.",
          "Stays of equal length — apply to the Schengen country you will visit first.",
        ],
      },
      {
        heading: "Appointments and timing",
        body: [
          "Many Schengen states accept applications through an external visa service centre, and you may have to book an appointment before lodging the application. The Visa Code sets the earliest and latest points at which an application can be lodged before travel, and demand rises sharply ahead of holiday seasons.",
          "We help you work out the correct country under the rules above, show you how to book on that country's official appointment system, and prepare your file so it is ready when a slot is available. Choosing a country only because it has earlier appointments, when it is not your real main destination, means applying to a consulate that is not responsible for your trip under those rules.",
        ],
      },
      {
        heading: "Multiple-entry visas and refusals",
        body: [
          "A Schengen visa can be issued for a single entry or for multiple entries, and the Visa Code sets the rules on validity and multiple-entry visas. The consulate decides the number of entries and the validity it grants, so a multiple-entry visa cannot be assumed.",
          "If your application is refused, the consulate must tell you why and how to submit an appeal. You can also submit a new application. We review the refusal with you and advise which route is realistic.",
        ],
      },
    ],
    help: [
      "Advice on the correct Schengen state to apply to for your itinerary",
      "Application form filling and document checklist for that country's requirements",
      "Appointment booking guidance on the official system for the relevant consulate",
      "Cover letter and day-by-day travel plan consistent with your documents",
      "Refusal review and documentation for an appeal or a fresh application",
    ],
    documents: [
      ...VISITOR_DOCUMENTS,
      "Travel medical insurance that meets the Schengen requirements",
      "Evidence of where you will stay, or an invitation or sponsorship document from your host in the form that country requires",
      "Invitation from the company or event organiser, for business visits",
    ],
    faqs: [
      { question: "Is Ireland covered by a Schengen visa?", answer: "No. Ireland is an EU member but is not in the Schengen area and issues its own visas. The United Kingdom is also outside Schengen. Each needs its own application." },
      { question: "Can I get a multiple-entry Schengen visa on my first application?", answer: "It is for the consulate to decide. Under the Visa Code it sets the number of entries and the validity of each visa, looking at your application and travel history. We cannot promise a multiple-entry visa." },
      { question: "Can NewVisa arrange an early appointment?", answer: "No. Appointments are released by each consulate or its visa application centre, and we have no special access to them. We guide you through the official booking process and make sure your documents are ready in time." },
      { question: "Who decides a Schengen visa application?", answer: "The consulate of the Schengen state you apply to. NewVisa is a private consultancy and is not an embassy, a consulate or a visa application centre; the outcome depends on your circumstances and cannot be guaranteed." },
    ],
    sources: [
      SOURCES.euVisaPolicy,
      { label: "European Commission — Schengen area", url: "https://home-affairs.ec.europa.eu/policies/schengen/schengen-area_en" },
      { label: "European Commission — EU visa policy", url: "https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en" },
    ],
    lastReviewed: "2026-12-20",
    related: [SIBLINGS.uk, SIBLINGS.usa],
  },
];
