import type { LandingPage } from "../types";

/**
 * P1 — Skilled immigration & permanent residency (brief §2).
 * Australia skilled migration / PR, Canada PR / Express Entry / PNP,
 * Germany Opportunity Card, skilled immigration and EU Blue Card.
 *
 * Copy is deliberately general: no fees, cut-off scores, quotas or processing
 * times. Check each page against its `sources` and set `lastReviewed` before
 * it is published.
 */

const SKILLED_DOCUMENTS = [
  "Passport and identity documents",
  "Degree / diploma certificates and transcripts",
  "Employment reference letters describing duties, dates and hours",
  "Pay slips, tax records or bank statements supporting your work history",
  "English (or other accepted) language test results",
  "Documents for your spouse or partner and dependent children, if they are included",
];

const AU_SOURCES = {
  skillSelect: { label: "Department of Home Affairs — SkillSelect", url: "https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect" },
  occupationList: { label: "Department of Home Affairs — Skilled occupation list", url: "https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list" },
};

const CA_SOURCES = {
  expressEntry: { label: "IRCC — Express Entry", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html" },
  pnp: { label: "IRCC — Provincial Nominee Program", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/provincial-nominees.html" },
};

const DE_SOURCES = {
  opportunityCard: { label: "Make it in Germany — Opportunity Card", url: "https://www.make-it-in-germany.com/en/visa-residence/types/job-search-opportunity-card" },
  blueCard: { label: "Make it in Germany — EU Blue Card", url: "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card" },
  skilledAct: { label: "Make it in Germany — Skilled Immigration Act", url: "https://www.make-it-in-germany.com/en/visa-residence/skilled-immigration-act" },
  // Copy was checked against these on 2026-12-22: AufenthG §§18, 18a-c, 18g, 18i, 20a, 20b, 30, 32; BeschV §6.
  residenceAct: { label: "German Residence Act (Aufenthaltsgesetz)", url: "https://www.gesetze-im-internet.de/aufenthg_2004/" },
  employmentRegulation: { label: "German Employment Regulation (Beschäftigungsverordnung)", url: "https://www.gesetze-im-internet.de/beschv_2013/__6.html" },
  bamfBlueCard: { label: "Federal Office for Migration and Refugees (BAMF) — EU Blue Card", url: "https://www.bamf.de/EN/Themen/MigrationAufenthalt/ZuwandererDrittstaaten/Migrathek/BlaueKarteEU/blauekarteeu-node.html" },
  recognition: { label: "Recognition in Germany — official recognition portal", url: "https://www.anerkennung-in-deutschland.de/html/en/" },
};

export const P1_PAGES: LandingPage[] = [
  // ------------------------------------------------------------------ Australia
  {
    path: "/australia/skilled-migration",
    priority: 1,
    pipeline: "skilled",
    destination: "australia",
    label: "Australia Skilled Migration & PR",
    title: "Australia PR from India — Skilled Migration Assistance",
    description: "Australia PR and skilled migration assistance from India: points and skills assessment, SkillSelect EOI and state nomination for subclass 189, 190 and 491.",
    h1: "Australia PR & Skilled Migration from India",
    intro: "Australia selects skilled migrants through a points-tested system. We assess your profile, tell you honestly which skilled visa fits, and prepare your documentation from skills assessment to visa application.",
    keywords: [
      "Australia PR from India", "Australia permanent residency", "Australia skilled migration", "Australia skilled visa", "Australia PR consultant",
      "Australia PR eligibility", "Australia points assessment", "Australia skilled visa assessment", "Australia skilled occupation list",
      "Australia skills assessment", "Australia EOI assistance", "Australia SkillSelect", "Australia PR points assessment",
      "Australia PR for IT professionals", "Australia PR for engineers", "Australia PR for accountants", "Australia PR for healthcare professionals",
    ],
    audience: [
      "Skilled professionals in India with a recognised qualification and relevant work experience",
      "IT professionals, engineers, accountants and healthcare professionals whose occupation is on an Australian skilled occupation list",
      "Applicants who want to include a spouse or partner and children in one application",
    ],
    sections: [
      {
        heading: "How Australian skilled migration works",
        body: [
          "Most skilled visas follow the same sequence. You nominate an occupation from the relevant skilled occupation list, obtain a positive skills assessment from the assessing authority for that occupation, prove your English ability, and submit an Expression of Interest (EOI) in SkillSelect. Your EOI is ranked on the points test, and you can only apply for the visa after you receive an invitation.",
          "Points are awarded for factors such as age, English ability, skilled employment, qualifications, Australian study, partner skills and state or regional nomination. An invitation depends on your points, your occupation and the places available in each round — submitting an EOI does not guarantee one.",
          "The Department of Home Affairs has announced that a new points test begins on 1 July 2027, so we assess your profile against the rules in force when you plan to apply.",
        ],
      },
      {
        heading: "The three main points-tested visas",
        bullets: [
          "Skilled Independent visa (subclass 189) — permanent residence without a sponsor or state nomination.",
          "Skilled Nominated visa (subclass 190) — permanent residence with nomination by an Australian state or territory.",
          "Skilled Work Regional (Provisional) visa (subclass 491) — a provisional visa for regional Australia with state nomination or eligible family sponsorship, and a pathway to permanent residence.",
        ],
      },
      {
        heading: "Australia PR points assessment",
        body: [
          "A points assessment is the first thing we do. It shows where you stand on the published points test today, which factors you can still improve — for example a higher English score or a partner skills assessment — and whether the independent, state-nominated or regional route is the most realistic for your occupation.",
        ],
      },
      {
        heading: "Skills assessment by profession",
        body: [
          "Each occupation is assessed by a designated authority with its own rules — for example the Australian Computer Society for many ICT occupations, Engineers Australia for engineers, and CPA Australia, CA ANZ or IPA for accountants. Healthcare occupations usually also involve registration requirements. We identify the correct occupation code and authority and prepare the employment evidence they expect.",
        ],
      },
    ],
    help: [
      "Profile review and points assessment against the current points test",
      "Occupation mapping and skills-assessment documentation",
      "EOI preparation in SkillSelect and state nomination applications",
      "Visa application preparation, document review and submission support",
      "Guidance for your spouse or partner and dependent children",
    ],
    documents: SKILLED_DOCUMENTS,
    faqs: [
      { question: "Can I apply for Australia PR directly from India?", answer: "Yes. The Expression of Interest and the visa application are made online, and you can be outside Australia when you apply. You do need to be invited before you can lodge a points-tested visa application." },
      { question: "How many points do I need for Australia PR?", answer: "The Department of Home Affairs publishes the minimum points score needed to be invited. The points actually required to be invited change from round to round and by occupation, so we assess your profile against the latest published outcomes rather than quote a fixed number." },
      { question: "Does a job offer help?", answer: "The subclass 189, 190 and 491 visas do not require a job offer. Some state nomination streams give preference to applicants working in that state or in priority sectors, and employer-sponsored visas are a separate route." },
      { question: "Can NewVisa guarantee an invitation or visa?", answer: "No. Invitations and visa decisions are made only by the Australian Government and the nominating state or territory, and depend on your individual circumstances. We make sure your application is accurate, complete and well documented." },
    ],
    sources: [AU_SOURCES.skillSelect, AU_SOURCES.occupationList, { label: "Department of Home Affairs — Points table for skilled visas", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table" }],
    lastReviewed: "2026-12-20",
    related: ["/canada-pr", "/germany/opportunity-card"],
  },
  {
    path: "/australia/subclass-189",
    priority: 1,
    pipeline: "skilled",
    destination: "australia",
    parent: "/australia/skilled-migration",
    label: "Subclass 189 Skilled Independent Visa",
    title: "Australia Subclass 189 Visa — Skilled Independent Visa Help",
    description: "Subclass 189 Skilled Independent visa assistance from India: eligibility and points assessment, skills assessment, SkillSelect EOI and visa application documentation.",
    h1: "Subclass 189 Skilled Independent Visa",
    intro: "The subclass 189 visa gives permanent residence to invited skilled workers without an employer sponsor or state nomination. Invitations are competitive and are ranked on points.",
    keywords: ["Subclass 189 skilled independent visa", "Australia skilled independent visa", "Australia PR points assessment", "Australia SkillSelect"],
    audience: [
      "Applicants with strong points who do not want to be tied to a particular state or region",
      "Professionals whose occupation is on the list that applies to the subclass 189 visa",
    ],
    sections: [
      {
        heading: "Who can be considered",
        bullets: [
          "Your occupation is on the skilled occupation list that applies to subclass 189",
          "You hold a positive skills assessment for that occupation",
          "You are under the maximum age set for the visa when you are invited",
          "You have at least competent English",
          "You meet the points-test pass mark and receive an invitation to apply",
          "You and your family members meet health and character requirements",
        ],
      },
      {
        heading: "How the subclass 189 process runs",
        body: [
          "You submit an Expression of Interest in SkillSelect and wait for an invitation round. EOIs are ranked against each other and invitations depend on the places available for each occupation, so the points needed in practice are often above the minimum. Once invited, you have a limited period to lodge a complete visa application with all supporting documents.",
          "Because competition is high, many applicants lodge an EOI for subclass 189 and also consider state nomination under subclass 190 or 491. We will tell you plainly if 189 is realistic for your occupation and points.",
        ],
      },
      {
        heading: "What the visa allows",
        bullets: [
          "Live, work and study anywhere in Australia as a permanent resident",
          "Include eligible family members in the application",
          "Apply for Australian citizenship later, if you meet the residence requirements",
        ],
      },
    ],
    help: [
      "Points assessment and an honest view of your chances under 189 versus 190 or 491",
      "Skills-assessment file preparation for your assessing authority",
      "EOI drafting and review so that every claim can be evidenced",
      "Post-invitation visa application preparation and document checklist",
    ],
    documents: SKILLED_DOCUMENTS,
    faqs: [
      { question: "Is the subclass 189 visa a PR visa?", answer: "Yes. It is a permanent visa from the day it is granted." },
      { question: "Do I need a sponsor or a job offer?", answer: "No. Subclass 189 does not require an employer, a state or territory nomination or a family sponsor. You must be invited through SkillSelect." },
      { question: "What if I am not invited?", answer: "An EOI stays in SkillSelect for a limited period and can be updated if your points change. We also review state-nominated options under subclass 190 and 491, where the occupation lists and selection criteria are different." },
    ],
    sources: [{ label: "Department of Home Affairs — Skilled Independent visa (subclass 189)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189" }, AU_SOURCES.skillSelect],
    lastReviewed: "2026-12-20",
    related: ["/australia/subclass-190", "/australia/subclass-491"],
  },
  {
    path: "/australia/subclass-190",
    priority: 1,
    pipeline: "skilled",
    destination: "australia",
    parent: "/australia/skilled-migration",
    label: "Subclass 190 Skilled Nominated Visa",
    title: "Australia Subclass 190 Visa — State Nominated PR Assistance",
    description: "Australia subclass 190 state nominated visa assistance: state nomination requirements, EOI, points assessment and application documentation for applicants from India.",
    h1: "Australia Subclass 190 State Nominated Visa",
    intro: "The subclass 190 visa is a permanent visa for skilled workers nominated by an Australian state or territory. Nomination adds points to your EOI, but each state sets its own occupation list and criteria.",
    keywords: ["Australia subclass 190 visa", "Australia state nominated visa", "Australia state nomination", "Australia EOI assistance"],
    audience: [
      "Applicants whose points are not competitive for subclass 189 on their own",
      "Professionals whose occupation is in demand in a particular state or territory",
      "Applicants willing to commit to living and working in the nominating state",
    ],
    sections: [
      {
        heading: "How state nomination works",
        body: [
          "You submit an EOI in SkillSelect and indicate interest in one or more states or territories. Each state runs its own nomination programme with its own occupation list, registration-of-interest steps and priorities, and these change during the programme year. If a state nominates you, SkillSelect issues an invitation to apply for the visa.",
          "States commonly look at your occupation, points, English level, work experience, and whether you already live, work or have studied there. Offshore applicants are accepted by some states and streams and not by others.",
        ],
      },
      {
        heading: "Core requirements",
        bullets: [
          "Occupation on the relevant skilled list and on the nominating state's list",
          "Positive skills assessment",
          "Nomination by a state or territory government",
          "Meet the points test and age and English requirements for the visa",
          "Any further conditions the nominating state or territory sets, such as a commitment to live and work there",
        ],
      },
      {
        heading: "Choosing the right state",
        body: [
          "The right state is the one where your occupation is open and your profile matches its current priorities — not simply the most popular one. We compare the published state criteria against your occupation and experience before you spend money on an application.",
        ],
      },
    ],
    help: [
      "State-by-state review of open occupations and criteria for your profile",
      "EOI and state registration-of-interest preparation",
      "Nomination application documentation, including commitment statements where required",
      "Visa application preparation after nomination",
    ],
    documents: SKILLED_DOCUMENTS,
    faqs: [
      { question: "Is subclass 190 permanent residence?", answer: "Yes. It is a permanent visa. Each state or territory sets its own nomination conditions, which can include a commitment to live and work there." },
      { question: "Can I apply for state nomination from India?", answer: "Some states and streams accept offshore applicants and others are limited to people already living or working in the state. This changes, so we check the current published criteria for your occupation." },
      { question: "Does nomination guarantee the visa?", answer: "No. Nomination is decided by the state or territory, and the visa is decided separately by the Department of Home Affairs." },
    ],
    sources: [{ label: "Department of Home Affairs — Skilled Nominated visa (subclass 190)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-nominated-190" }, AU_SOURCES.skillSelect],
    lastReviewed: "2026-12-20",
    related: ["/australia/subclass-189", "/australia/subclass-491"],
  },
  {
    path: "/australia/subclass-491",
    priority: 1,
    pipeline: "skilled",
    destination: "australia",
    parent: "/australia/skilled-migration",
    label: "Subclass 491 Regional Skilled Visa",
    title: "Australia Subclass 491 Visa — Regional Skilled Visa Assistance",
    description: "Australia subclass 491 regional skilled visa assistance: state nomination or family sponsorship, points assessment, EOI and the pathway to permanent residence.",
    h1: "Australia Subclass 491 Regional Skilled Visa",
    intro: "The subclass 491 visa is a provisional visa for skilled workers who will live and work in designated regional Australia. It carries the most nomination points and leads to a permanent residence pathway.",
    keywords: ["Australia subclass 491 visa", "Australia regional skilled visa", "Australia state nomination", "Australia skilled visa assessment"],
    audience: [
      "Applicants who need additional points to be competitive",
      "Professionals open to living outside the largest metropolitan areas",
      "Applicants with an eligible relative living in a designated regional area",
    ],
    sections: [
      {
        heading: "Two ways to qualify",
        bullets: [
          "State or territory nomination — a state government nominates you for a regional area under its own occupation list and criteria.",
          "Family sponsorship — an eligible relative who usually lives in a designated area of Australia sponsors you.",
        ],
      },
      {
        heading: "What 'provisional' means",
        body: [
          "The subclass 491 visa is granted for a fixed period and requires you to live, work and study only in designated regional areas. Most of Australia outside the largest cities is designated regional, including several capital cities.",
          "After holding the visa for the required period and complying with its conditions, you may apply for the Permanent Residence (Skilled Regional) visa (subclass 191). The permanent visa is a separate application with its own criteria.",
        ],
      },
      {
        heading: "Core requirements",
        bullets: [
          "Occupation on the relevant skilled list",
          "Positive skills assessment",
          "Nomination by a state or territory, or sponsorship by an eligible relative",
          "Meet the points test and age and English requirements",
          "Receive an invitation to apply through SkillSelect",
        ],
      },
    ],
    help: [
      "Points assessment showing the effect of regional nomination or sponsorship",
      "Review of state regional lists and family-sponsorship eligibility",
      "EOI, nomination and visa application documentation",
      "Planning for the later permanent residence application",
    ],
    documents: SKILLED_DOCUMENTS,
    faqs: [
      { question: "Is the subclass 491 visa PR?", answer: "No. It is a provisional visa. It offers a pathway to permanent residence through subclass 191 once you meet that visa's requirements." },
      { question: "Can my family come with me?", answer: "Eligible family members can be included. They must also live, work and study in a designated regional area." },
      { question: "Which areas count as regional?", answer: "The Department of Home Affairs publishes the list of designated regional areas by postcode. We confirm the current list for the state you are considering." },
    ],
    sources: [{ label: "Department of Home Affairs — Skilled Work Regional (Provisional) visa (subclass 491)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-work-regional-provisional-491" }, AU_SOURCES.skillSelect],
    lastReviewed: "2026-12-20",
    related: ["/australia/subclass-190", "/australia/subclass-189"],
  },

  // ------------------------------------------------------------------ Canada
  {
    path: "/canada-pr",
    priority: 1,
    pipeline: "canada-pr",
    destination: "canada",
    label: "Canada PR",
    title: "Canada PR from India — Express Entry & PNP Assistance",
    description: "Canada PR assistance from India: CRS score assessment, Express Entry profile, Provincial Nominee Program options and permanent residence application documentation.",
    h1: "Canada PR from India",
    intro: "Canadian permanent residence for skilled workers runs mainly through Express Entry and the Provincial Nominee Program. We assess your CRS score, show you the realistic routes, and prepare your profile and application.",
    keywords: [
      "Canada PR from India", "Canada permanent residence assistance", "Canada skilled immigration", "Canada skilled worker PR", "Canada PR eligibility",
      "Canada CRS score assessment", "Canada Rural Community Immigration Pilot", "RCIP Canada", "RNIP Canada (legacy)",
    ],
    audience: [
      "Skilled workers with a degree or diploma and qualifying skilled work experience",
      "Applicants with strong English or French language scores",
      "Families who want to settle in Canada permanently",
    ],
    sections: [
      {
        heading: "The main skilled routes to Canada PR",
        bullets: [
          "Express Entry — the federal system that manages the Federal Skilled Worker Program, the Canadian Experience Class and the Federal Skilled Trades Program.",
          "Provincial Nominee Program (PNP) — provinces and territories nominate candidates who meet their own labour-market needs, either through Express Entry or directly.",
          "Rural community immigration — the Rural Community Immigration Pilot (RCIP) and the permanent Rural Community Immigration Program that replaces it, built around a job offer from an approved employer and a recommendation from a participating community.",
        ],
      },
      {
        heading: "Canada PR eligibility at a glance",
        body: [
          "Eligibility depends on the programme, but the same building blocks appear in most of them: skilled work experience classified under Canada's National Occupational Classification (NOC) and TEER system, approved language test results, an Educational Credential Assessment (ECA) for education obtained outside Canada, and settlement funds unless you are exempt.",
          "Meeting the minimum requirements only lets you enter the pool or apply to a province. Selection is competitive and based on ranking or provincial priorities.",
        ],
      },
      {
        heading: "CRS score assessment",
        body: [
          "The Comprehensive Ranking System (CRS) ranks Express Entry candidates on age, education, language ability, work experience and additional factors such as a provincial nomination or French-language ability. We calculate your current score, compare it with recent published draws, and identify what could raise it — for example retaking a language test or adding your spouse's credentials.",
        ],
      },
      {
        heading: "A note on RNIP, RCIP and the new rural programme",
        body: [
          "The Rural and Northern Immigration Pilot (RNIP) is a legacy programme that has ended and no longer accepts new applications. The Rural Community Immigration Pilot (RCIP) closes on 1 January 2027, when IRCC's permanent Rural Community Immigration Program opens. Both are employer-driven and limited to participating communities. We will tell you whether the rural route is a practical option for your occupation.",
        ],
      },
    ],
    help: [
      "CRS score assessment and route recommendation",
      "Guidance on language tests and the Educational Credential Assessment",
      "Express Entry profile preparation and review",
      "Provincial nomination applications where your profile fits",
      "Post-invitation permanent residence application documentation",
    ],
    documents: [
      "Passport",
      "Language test results (for example IELTS General Training, CELPIP-General or PTE Core for English)",
      "Educational Credential Assessment report",
      "Employment reference letters with duties, hours, salary and dates",
      "Proof of settlement funds",
      "Police certificates and medical examination, when requested",
    ],
    faqs: [
      { question: "What CRS score do I need for Canada PR?", answer: "There is no fixed score. IRCC sets the cut-off in each draw, and general, programme-specific and category-based draws have different cut-offs. We compare your score with the latest published draws rather than promise a number." },
      { question: "Do I need a job offer?", answer: "Not for most Express Entry candidates. Some provincial streams and the rural community route do require an offer from an eligible employer." },
      { question: "Can I include my family?", answer: "Yes. Your spouse or common-law partner and dependent children can be included in your permanent residence application." },
      { question: "Is NewVisa part of the Canadian government?", answer: "No. NewVisa Global Odyssey is a private consultancy. Applications are assessed and decided only by Immigration, Refugees and Citizenship Canada (IRCC) and the provinces." },
    ],
    sources: [CA_SOURCES.expressEntry, CA_SOURCES.pnp, { label: "IRCC — Rural Community Immigration Pilot", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/rural-franco-pilots/rural-immigration.html" }, { label: "IRCC — Rural Community Immigration Program", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/rural-franco-pilots/rural-immigration-program.html" }],
    lastReviewed: "2026-12-20",
    related: ["/australia/skilled-migration", "/germany/opportunity-card"],
  },
  {
    path: "/canada/express-entry",
    priority: 1,
    pipeline: "canada-pr",
    destination: "canada",
    parent: "/canada-pr",
    label: "Canada Express Entry",
    title: "Canada Express Entry Assistance — FSWP, CEC & FSTP",
    description: "Canada Express Entry assistance from India: Federal Skilled Worker Program, Canadian Experience Class and Federal Skilled Trades eligibility, CRS score and profile help.",
    h1: "Canada Express Entry Assistance",
    intro: "Express Entry is the online system Canada uses to manage skilled permanent residence applications. Candidates are ranked by CRS score and the highest-ranked are invited to apply.",
    keywords: [
      "Canada Express Entry assistance", "Express Entry profile assistance", "Federal Skilled Worker Program Canada", "FSWP Canada",
      "Canadian Experience Class", "CEC Canada", "Federal Skilled Trades Program", "FSTP Canada", "Canada CRS score assessment",
    ],
    audience: [
      "Skilled workers outside Canada applying under the Federal Skilled Worker Program",
      "People with skilled Canadian work experience applying under the Canadian Experience Class",
      "Qualified tradespeople applying under the Federal Skilled Trades Program",
    ],
    sections: [
      {
        heading: "The three Express Entry programmes",
        bullets: [
          "Federal Skilled Worker Program (FSWP) — for skilled workers with foreign work experience who meet the programme's selection factors for education, language, experience, age, arranged employment and adaptability.",
          "Canadian Experience Class (CEC) — for people who already have qualifying skilled work experience gained in Canada.",
          "Federal Skilled Trades Program (FSTP) — for workers qualified in an eligible skilled trade, with either a valid job offer or a Canadian certificate of qualification.",
        ],
      },
      {
        heading: "How Express Entry works",
        body: [
          "First you confirm that you are eligible for at least one programme. You then create an Express Entry profile and enter the pool, where you receive a Comprehensive Ranking System (CRS) score. IRCC holds regular draws — general, programme-specific and category-based — and issues Invitations to Apply (ITAs) to the highest-ranked candidates in each draw.",
          "After an invitation you have a limited time to submit a complete permanent residence application. Every claim in your profile must be supported by documents, and a mismatch between the profile and the evidence can lead to refusal.",
        ],
      },
      {
        heading: "Improving your CRS score",
        bullets: [
          "Higher language test results in English, and additional points for French",
          "Completing an Educational Credential Assessment for every qualification",
          "Including your spouse's language results and education",
          "A provincial nomination through an Express Entry-aligned PNP stream",
          "Additional skilled work experience",
          "Canadian work experience or a qualifying job offer in an eligible high-wage occupation, which IRCC scores under the Labour Market Integration factor",
        ],
      },
    ],
    help: [
      "Programme eligibility check for FSWP, CEC and FSTP",
      "CRS calculation and a plan to improve your score",
      "Express Entry profile creation and accuracy review",
      "Employment letter and document review against IRCC requirements",
      "Permanent residence application preparation after an invitation",
    ],
    documents: [
      "Passport",
      "Approved language test results",
      "Educational Credential Assessment report",
      "Employment reference letters matching your NOC duties",
      "Proof of settlement funds, unless exempt",
    ],
    faqs: [
      { question: "How long does an Express Entry profile stay valid?", answer: "A profile remains in the pool for a limited period set by IRCC. If you are not invited in that time you can submit a new profile, provided you are still eligible." },
      { question: "What are category-based draws?", answer: "IRCC can invite candidates with specific attributes, such as French-language ability or experience in particular occupations. Categories are reviewed by IRCC and can change, so we check the current list for your occupation." },
      { question: "Can NewVisa guarantee an Invitation to Apply?", answer: "No. Invitations depend on your CRS score and the draws IRCC holds. We make sure your profile is accurate and your score is as strong as your genuine circumstances allow." },
    ],
    sources: [CA_SOURCES.expressEntry, { label: "IRCC — Comprehensive Ranking System (CRS) criteria", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html" }],
    lastReviewed: "2026-12-20",
    related: ["/canada/pnp"],
  },
  {
    path: "/canada/pnp",
    priority: 1,
    pipeline: "canada-pr",
    destination: "canada",
    parent: "/canada-pr",
    label: "Canada PNP",
    title: "Canada PNP — Provincial Nominee Program Assistance",
    description: "Canada PNP assistance from India: compare provincial nominee programs including Alberta AAIP, Ontario OINP, Saskatchewan SINP, Manitoba MPNP and BC PNP for your profile.",
    h1: "Canada Provincial Nominee Program (PNP)",
    intro: "Under the Provincial Nominee Program, Canadian provinces and territories nominate people who have the skills their economy needs. A nomination can be the deciding factor for candidates whose CRS score is not competitive on its own.",
    keywords: [
      "Canada PNP", "Provincial Nominee Program Canada", "Canada provincial nomination", "Alberta Advantage Immigration Program", "Alberta AAIP",
      "Ontario OINP", "Saskatchewan SINP", "Manitoba MPNP", "British Columbia BC PNP", "New Brunswick PNP", "Nova Scotia Nominee Program",
      "PEI PNP", "Newfoundland and Labrador pathways",
    ],
    audience: [
      "Express Entry candidates who need a provincial nomination to be invited",
      "Skilled workers with experience in an occupation a province is targeting",
      "Applicants with a job offer, study history or family connection in a particular province",
    ],
    sections: [
      {
        heading: "Two kinds of PNP stream",
        bullets: [
          "Express Entry streams — for candidates who also qualify for a federal Express Entry programme; a nomination adds a large number of CRS points and the application is processed through Express Entry.",
          "Non-Express Entry streams — you apply to the province first and, once nominated, submit a separate permanent residence application to IRCC.",
        ],
      },
      {
        heading: "Provincial programmes we assess",
        bullets: [
          "Alberta Advantage Immigration Program (AAIP) — the current name of Alberta's nominee programme",
          "Ontario Immigrant Nominee Program (OINP) — Ontario has closed its earlier streams and launched the Ontario Workforce Priority stream",
          "Saskatchewan Immigrant Nominee Program (SINP)",
          "Manitoba Provincial Nominee Program (MPNP)",
          "British Columbia Provincial Nominee Program (BC PNP)",
          "New Brunswick's provincial nominee streams",
          "Nova Scotia Nominee Program (NSNP)",
          "Prince Edward Island's provincial nominee streams",
          "Newfoundland and Labrador Provincial Nominee Program (NLPNP) and related pathways",
        ],
      },
      {
        heading: "How provinces select candidates",
        body: [
          "Every province publishes its own streams, target occupations and selection systems, and opens and closes intakes through the year. Many streams require a job offer from an employer in the province, previous work or study there, or an occupation on a priority list. Some issue invitations from an expression-of-interest pool of their own.",
          "Because stream status changes often, we check the province's official website on the day we assess your profile and do not rely on last year's rules.",
        ],
      },
      {
        heading: "Intention to live in the province",
        body: [
          "A provincial nomination is given on the basis that you genuinely intend to settle in that province. We prepare your application honestly around your real ties and plans.",
        ],
      },
    ],
    help: [
      "Province-by-province comparison for your occupation and profile",
      "Expression-of-interest and nomination application documentation",
      "Coordination with your Express Entry profile for aligned streams",
      "Permanent residence application preparation after nomination",
    ],
    faqs: [
      { question: "Which province is easiest for Canada PR?", answer: "There is no easiest province. The best option is the one whose open streams match your occupation, experience, language level and ties. That changes as provinces update their intakes." },
      { question: "Do I need a job offer for PNP?", answer: "Some streams require one and others do not. Requirements differ by province and stream, and we confirm them against the province's current published criteria." },
      { question: "Does a nomination guarantee PR?", answer: "No. A nomination supports your application, but IRCC makes the final decision on the permanent residence application." },
    ],
    sources: [CA_SOURCES.pnp, { label: "Government of Alberta — Alberta Advantage Immigration Program", url: "https://www.alberta.ca/alberta-advantage-immigration-program" }, { label: "Government of Ontario — Ontario Immigrant Nominee Program", url: "https://www.ontario.ca/page/ontario-immigrant-nominee-program-oinp" }],
    lastReviewed: "2026-12-20",
    related: ["/canada/express-entry"],
  },

  // ------------------------------------------------------------------ Germany
  {
    path: "/germany/opportunity-card",
    priority: 1,
    pipeline: "skilled",
    destination: "germany",
    label: "Germany Opportunity Card",
    title: "Germany Opportunity Card from India — Chancenkarte Help",
    description: "Germany Opportunity Card (Chancenkarte) assistance from India: eligibility and points assessment, qualification recognition, financial proof and visa documentation.",
    h1: "Germany Opportunity Card (Chancenkarte) from India",
    intro: "The Opportunity Card lets qualified people from outside the EU travel to Germany to look for skilled work without first having a job offer. We assess whether you qualify and prepare your application file.",
    keywords: [
      "Germany Opportunity Card", "Germany Chancenkarte", "Germany Opportunity Card from India", "Germany Opportunity Card eligibility",
      "Germany Opportunity Card points", "Germany Opportunity Card assessment", "Germany job seeker immigration route",
    ],
    audience: [
      "Graduates and vocationally qualified professionals who want to search for a job in Germany in person",
      "Applicants whose qualification is recognised in Germany, or who can meet the points system",
      "Professionals with German or English language skills and funds to support their stay",
    ],
    sections: [
      {
        heading: "Two ways to qualify",
        bullets: [
          "As a skilled worker — your foreign qualification is recognised in Germany, or your degree is comparable to a German one, so you qualify without needing points.",
          "Through the points system — you meet the basic requirements and reach the minimum number of points for factors such as qualification, professional experience, language skills, age and a connection to Germany.",
        ],
      },
      {
        heading: "Basic requirements for the points route",
        bullets: [
          "A university degree, or a vocational qualification from at least two years of training, that is recognised by the state in the country where you obtained it",
          "Basic German (A1) or English at level B2 or above",
          "Proof that you can support yourself during your stay, for example through a blocked account, a declaration of commitment or a part-time employment contract",
        ],
      },
      {
        heading: "What the Opportunity Card allows",
        body: [
          "The card is first issued for up to one year for the purpose of finding qualified employment. During that time you may work up to 20 hours a week on average and do trial jobs of up to two weeks each with prospective employers. Once you find qualified employment you apply to change to a residence permit for work, such as a skilled worker permit or an EU Blue Card.",
          "The Opportunity Card is a job-search permit. It is not a work permit for a specific job and it is not permanent residence.",
        ],
      },
      {
        heading: "Opportunity Card points assessment",
        body: [
          "We check your qualification against Germany's recognition databases, calculate your points under the published criteria, and tell you whether to apply through the recognition route or the points route.",
        ],
      },
    ],
    help: [
      "Eligibility and points assessment",
      "Guidance on qualification recognition and the Statement of Comparability",
      "Financial-proof and blocked-account guidance",
      "Visa application documentation and appointment guidance",
      "Advice on moving to a work residence permit once you have a job offer",
    ],
    documents: [
      "Passport",
      "Degree or vocational qualification certificates, with proof of recognition or comparability where needed",
      "German or English language certificate",
      "Proof of financial means",
      "CV and evidence of professional experience",
      "Health insurance cover",
    ],
    faqs: [
      { question: "Do I need a job offer for the Opportunity Card?", answer: "No. The card exists so that you can look for a job in Germany. You do need to show that you can support yourself while you search." },
      { question: "Do I need to speak German?", answer: "The rules accept either basic German or good English for the points route, and extra points are available for stronger German. In practice German improves your chances of finding work in many occupations." },
      { question: "Is the Opportunity Card the same as the old job seeker visa?", answer: "No. The Opportunity Card was introduced under Germany's reformed Skilled Immigration Act and has its own points system and work rights. We advise on the route that applies to you today." },
      { question: "Does the card guarantee a job?", answer: "No. It gives you time in Germany to search. Finding employment depends on your profile and the job market, and NewVisa does not provide or guarantee jobs." },
    ],
    sources: [DE_SOURCES.residenceAct, DE_SOURCES.opportunityCard, DE_SOURCES.recognition],
    lastReviewed: "2026-12-22",
    related: ["/germany/skilled-immigration", "/germany/eu-blue-card"],
  },
  {
    path: "/germany/skilled-immigration",
    priority: 1,
    pipeline: "skilled",
    destination: "germany",
    label: "Germany Skilled Immigration",
    title: "Germany Skilled Worker Visa — Work Visa for Indians",
    description: "Germany skilled worker visa assistance for Indians: qualification recognition, employment visa requirements with a job offer, and work permit documentation.",
    h1: "Germany Skilled Worker Visa & Skilled Immigration",
    intro: "If you have a job offer from a German employer and a recognised qualification, the skilled worker route lets you live and work in Germany. We help you with recognition and the employment visa file.",
    keywords: [
      "Germany skilled immigration", "Germany skilled worker visa", "Germany work visa for Indians", "Germany qualification recognition",
      "Germany foreign degree recognition", "Germany employment visa", "Germany skilled professional visa", "Germany work permit assistance",
    ],
    audience: [
      "Professionals with a concrete job offer or employment contract from an employer in Germany",
      "Graduates whose degree is recognised or comparable to a German degree",
      "Vocationally trained workers whose training is recognised as equivalent in Germany",
    ],
    sections: [
      {
        heading: "Skilled worker routes with a job offer",
        bullets: [
          "Skilled workers with an academic qualification — a recognised or comparable university degree and a qualified job offer.",
          "Skilled workers with vocational training — a foreign vocational qualification recognised as equivalent to German training, and a qualified job offer.",
          "Workers with practical professional experience — in certain cases, a state-recognised foreign qualification plus at least two years of relevant experience in the last five years and a job offer meeting the salary condition set in the rules.",
        ],
      },
      {
        heading: "Qualification recognition",
        body: [
          "Recognition is the step that decides which route is open to you. University degrees are checked against the anabin database or through a Statement of Comparability from the Central Office for Foreign Education (ZAB). Vocational qualifications are assessed by the competent German authority for the profession. Regulated professions, such as many healthcare roles, need formal recognition or a licence before you can work.",
          "Where recognition is only partial, Germany also offers routes to complete it after arrival, such as a recognition partnership with an employer.",
        ],
      },
      {
        heading: "Applicants aged 45 or over",
        body: ["If you are 45 or older when you first apply for this permit, German law also asks for a minimum salary, which is revised every year, or proof of adequate pension provision."],
      },
      {
        heading: "How this differs from other German routes",
        body: [
          "This route needs a job offer. If you do not have one yet, the Opportunity Card is the job-search route. If you have a degree and a job offer above the salary threshold, the EU Blue Card may be more favourable. We keep the three routes separate and tell you which one fits.",
        ],
      },
    ],
    help: [
      "Assessment of the right German work route for your qualification and offer",
      "Recognition and Statement of Comparability guidance",
      "Review of your employment contract against the visa requirements",
      "Employment visa documentation and appointment guidance",
      "Dependant visa guidance for your spouse and children",
    ],
    documents: [
      "Passport",
      "Signed employment contract or binding job offer, with the employer's declaration of employment",
      "Qualification certificates and proof of recognition or comparability",
      "CV and experience letters",
      "Health insurance cover",
    ],
    faqs: [
      { question: "Can NewVisa find me a job in Germany?", answer: "No. NewVisa is an immigration and visa consultancy, not a recruitment or placement agency. We help with recognition and the visa once you have, or are seeking, a genuine offer." },
      { question: "Is German language required for a work visa?", answer: "It depends on the route and the profession. Some routes have no formal language requirement for the visa, while regulated professions usually require German. Employers often set their own requirement." },
      { question: "Can my family join me?", answer: "Spouses and children of skilled workers can usually apply for family reunification, subject to the conditions that apply to your permit." },
    ],
    sources: [DE_SOURCES.residenceAct, DE_SOURCES.employmentRegulation, DE_SOURCES.skilledAct, DE_SOURCES.recognition],
    lastReviewed: "2026-12-22",
    related: ["/germany/opportunity-card", "/germany/eu-blue-card"],
  },
  {
    path: "/germany/eu-blue-card",
    priority: 1,
    pipeline: "skilled",
    destination: "germany",
    label: "Germany EU Blue Card",
    title: "Germany EU Blue Card — Eligibility & Application Help",
    description: "Germany EU Blue Card assistance from India: degree recognition, job offer and salary threshold checks, application documentation and family reunification guidance.",
    h1: "Germany EU Blue Card",
    intro: "The EU Blue Card is Germany's residence permit for highly qualified professionals with a degree and a job offer that meets the salary threshold. It offers a faster route to settlement than many other work permits.",
    keywords: ["Germany EU Blue Card", "Germany skilled professional visa", "Germany employment visa", "Germany foreign degree recognition", "Germany work visa for Indians"],
    audience: [
      "University graduates with a job offer in Germany that matches their qualification",
      "IT specialists with substantial professional experience, including some without a formal degree",
      "Professionals in shortage occupations and recent graduates, for whom a lower salary threshold applies",
    ],
    sections: [
      {
        heading: "EU Blue Card requirements",
        bullets: [
          "A German degree, or a foreign degree that is recognised or comparable to a German one",
          "A concrete job offer or contract for at least six months",
          "A job that matches your qualification",
          "A gross annual salary at or above the threshold that applies to your occupation — thresholds are revised every year",
        ],
      },
      {
        heading: "Salary thresholds",
        body: [
          "Germany sets a standard salary threshold and a lower threshold for shortage occupations and for people who recently graduated. Both are updated annually. We check your offer against the figure in force when you apply instead of quoting a number that may be out of date.",
        ],
      },
      {
        heading: "Why applicants choose the Blue Card",
        bullets: [
          "Earlier eligibility for a permanent settlement permit: after 27 months in Blue Card employment, or 21 months with German at level B1, if the other conditions are met",
          "Favourable family reunification rules",
          "Easier movement to other EU countries after a qualifying period",
        ],
      },
      {
        heading: "Blue Card, skilled worker permit or Opportunity Card?",
        body: [
          "The EU Blue Card needs both a degree-level qualification and an offer above the threshold. If your salary is below it, the skilled worker permit may apply. If you have no offer yet, the Opportunity Card is the job-search route. These are separate permits with separate rules.",
        ],
      },
    ],
    help: [
      "Eligibility check against the current salary threshold and occupation rules",
      "Degree recognition and Statement of Comparability guidance",
      "Employment contract review for visa purposes",
      "Visa application documentation and appointment guidance",
      "Family reunification guidance",
    ],
    documents: [
      "Passport",
      "University degree with proof of recognition or comparability",
      "Signed employment contract or binding job offer stating gross annual salary",
      "Employer's declaration of employment",
      "CV and health insurance cover",
    ],
    faqs: [
      { question: "What is the minimum salary for a Germany EU Blue Card?", answer: "The threshold is set by the German government and revised each year, with a lower figure for shortage occupations and recent graduates. We confirm the current figure from the official source when we assess your offer." },
      { question: "Can IT professionals get a Blue Card without a degree?", answer: "Germany allows IT specialists with sufficient recent professional experience at an appropriate level to qualify in some cases without a formal degree. The conditions are specific, so we check your experience against them." },
      { question: "Does the EU Blue Card let me work anywhere in the EU?", answer: "No. A Blue Card issued by Germany is a German residence permit. It makes a later move to another EU country easier, but each country issues its own Blue Card under its own conditions." },
    ],
    sources: [DE_SOURCES.residenceAct, DE_SOURCES.bamfBlueCard, DE_SOURCES.blueCard, DE_SOURCES.recognition],
    lastReviewed: "2026-12-22",
    related: ["/germany/skilled-immigration", "/germany/opportunity-card"],
  },
];
