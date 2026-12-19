import type { LandingPage } from "../types";

/**
 * P3 — Study visas (brief §4).
 * Study visa hub plus Canada, Australia, UK, USA, Germany and New Zealand.
 *
 * Copy is deliberately general: no fees, tuition figures, financial
 * thresholds, work-hour limits, post-study durations or processing times.
 * NewVisa assists the student; admission is decided by the institution and
 * the visa by the government authority. Check each page against its `sources`
 * and set `lastReviewed` before it is published.
 */

const STUDY_DOCUMENTS = [
  "Passport and identity documents",
  "Academic certificates, mark sheets and transcripts",
  "Offer or acceptance document issued by the institution",
  "English (or other accepted) language test results, where required",
  "Evidence of funds and of the source of those funds",
  "Statement of purpose or cover letter written in your own words",
  "Evidence explaining any gap in study or employment, where relevant",
];

const STUDY_SOURCES = {
  canada: { label: "IRCC — Study permit", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html" },
  australia: { label: "Department of Home Affairs — Student visa (subclass 500)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500" },
  uk: { label: "GOV.UK — Student visa", url: "https://www.gov.uk/student-visa" },
  usa: { label: "U.S. Department of Homeland Security — Study in the States: Students", url: "https://studyinthestates.dhs.gov/students" },
};

export const P3_PAGES: LandingPage[] = [
  // ------------------------------------------------------------------ Hub
  {
    path: "/study-visa",
    priority: 3,
    pipeline: "study",
    label: "Study Visa",
    title: "Study Visa from India — Student Visa & Admission Assistance",
    description: "Study visa assistance from India: course and institution guidance, university application help, SOP and financial documentation, and student visa applications.",
    h1: "Study Abroad & Student Visa Assistance from India",
    intro: "A student visa application is only as strong as the study plan behind it. We help you choose a course that makes sense for your background, prepare your admission applications, and build an honest, well-documented visa file.",
    keywords: [
      "study visa from India", "student visa consultant", "overseas education consultant", "study abroad consultant", "international student visa assistance",
      "student visa application assistance", "university admission assistance", "overseas admission guidance", "student visa documentation",
      "student visa eligibility", "study abroad application assistance", "student visa SOP writing", "student visa financial documentation",
      "university application assistance", "course selection guidance", "student visa SOP", "statement of purpose writing", "student visa cover letter",
      "education document review", "student visa financial explanation letter", "student visa application checklist", "post-landing assistance",
      "Ireland student visa", "France student visa", "Italy student visa", "Netherlands student visa", "Spain student visa", "Portugal student visa",
      "Singapore student visa", "Malaysia student visa", "UAE student visa",
    ],
    audience: [
      "Students in India finishing school or an undergraduate degree who plan to study overseas",
      "Working professionals returning to study for a postgraduate or specialised qualification",
      "Parents who want a clear, realistic picture of the admission and visa steps before committing",
      "Applicants with a study gap or an earlier visa refusal who need their circumstances documented properly",
    ],
    sections: [
      {
        heading: "The study abroad sequence",
        body: [
          "Whatever the destination, the steps run in the same order, and each one depends on the one before it.",
        ],
        bullets: [
          "Course and institution selection — choosing a programme that follows logically from your education and career plans, at an institution approved to enrol international students.",
          "Admission and offer — applying to the institution, meeting any conditions and receiving the acceptance document the visa authority asks for.",
          "Financial documentation — showing that the funds for tuition and living costs are available and where they come from.",
          "Visa application — the forms, supporting documents, biometrics, medical checks and interview that the destination requires.",
          "Pre-departure — understanding the conditions attached to your visa and what you must do on arrival.",
        ],
      },
      {
        heading: "What visa officers assess",
        bullets: [
          "Genuine student intent — whether your main purpose is to study the course you have been accepted for.",
          "Academic progression — whether the course is a sensible next step from what you have studied or worked in so far.",
          "Funds — whether the money is sufficient, genuinely available to you and from a source you can explain.",
          "Study gaps — what you were doing during any break in education, supported by evidence.",
          "Your history — previous travel, earlier visa applications and any refusals, which must always be declared truthfully.",
        ],
      },
      {
        heading: "Services that support your application",
        bullets: [
          "University application assistance and overseas admission guidance",
          "Course selection guidance based on your academic record and goals",
          "Statement of purpose (SOP) and student visa cover letter guidance — the statement stays your own, in your own words",
          "Student visa financial explanation letter and financial documentation guidance",
          "Education document review before anything is submitted",
          "A student visa application checklist specific to your destination and course level",
          "Post-landing assistance — guidance on the registration and compliance steps that follow arrival",
        ],
      },
      {
        heading: "Destinations we assist with",
        body: [
          "We have dedicated pages for Canada, Australia, the United Kingdom, the United States, Germany and New Zealand. We also assist with student visas for Ireland, France, Italy, the Netherlands, Spain, Portugal, Singapore, Malaysia and the UAE on enquiry — tell us your destination and intake and we will explain the current requirements.",
        ],
      },
    ],
    help: [
      "Profile review covering your academics, finances, study gaps and visa history",
      "Course and institution shortlisting guidance",
      "Admission application assistance and education document review",
      "SOP, cover letter and financial explanation letter guidance",
      "Student visa application documentation, interview preparation and pre-departure guidance",
    ],
    documents: STUDY_DOCUMENTS,
    faqs: [
      { question: "Which country is best for studying abroad from India?", answer: "There is no single best country. The right choice depends on your course, academic record, budget, language ability and long-term plans. We compare the options against your profile rather than steer you towards one destination." },
      { question: "Can I get a student visa with a study gap?", answer: "A gap does not automatically prevent a visa, but it has to be explained honestly and supported with evidence such as employment records or training certificates. Each authority weighs it as part of your overall circumstances." },
      { question: "Will NewVisa write my statement of purpose?", answer: "No. The statement must be your own genuine account of your background and plans. We guide you on structure, relevance and what the authority expects to see addressed, and we review your draft for clarity and consistency with your documents." },
      { question: "Can NewVisa guarantee admission or a visa?", answer: "No. Admission is decided by the institution and the visa by the government authority of the destination country, based on your individual circumstances. NewVisa Global Odyssey is a private consultancy and is not part of any government, embassy or university." },
    ],
    sources: [STUDY_SOURCES.canada, STUDY_SOURCES.australia, STUDY_SOURCES.uk],
    lastReviewed: "2026-12-20",
    related: ["/canada-pr", "/australia/skilled-migration"],
  },

  // ------------------------------------------------------------------ Canada
  {
    path: "/study-visa/canada",
    priority: 3,
    pipeline: "study",
    destination: "canada",
    parent: "/study-visa",
    label: "Canada Study Visa",
    title: "Canada Study Visa from India — Study Permit Assistance",
    description: "Canada study permit assistance from India: Letter of Acceptance from a DLI, provincial attestation letter, proof of funds and study permit documents.",
    h1: "Canada Study Permit for Indian Students",
    intro: "What most people call a Canada student visa is officially a study permit, issued by Immigration, Refugees and Citizenship Canada (IRCC). We help you prepare the admission, attestation and financial documents the application rests on.",
    keywords: ["Canada study visa", "Canada student visa", "Canada study permit"],
    audience: [
      "Students applying to Canadian colleges and universities for diploma, undergraduate or postgraduate programmes",
      "Applicants who hold, or are working towards, a Letter of Acceptance from a Designated Learning Institution",
      "Students who need help presenting family funds and their study plan clearly",
    ],
    sections: [
      {
        heading: "Study permit or student visa?",
        body: [
          "The study permit is the document that authorises you to study in Canada. It is not itself a travel document: when a permit is approved, applicants from India are also issued the visa needed to travel to Canada. In practice you make one application to IRCC and the two are handled together.",
        ],
      },
      {
        heading: "What a Canada study permit application needs",
        bullets: [
          "A Letter of Acceptance from a Designated Learning Institution (DLI) — only institutions on the official DLI list can host international students.",
          "A provincial or territorial attestation letter, where your level and type of study requires one — it is issued through the province or territory, normally via your institution. Students headed to Quebec need a Quebec Acceptance Certificate (CAQ) instead.",
          "Proof of funds covering tuition, living costs and travel at the level IRCC sets, which is revised from time to time.",
          "A study plan or letter of explanation setting out why you chose the course and how it fits your background.",
          "Biometrics, and a medical examination and police certificates where IRCC asks for them.",
        ],
      },
      {
        heading: "Proof of funds",
        body: [
          "IRCC wants to see that the money exists, that it is available to you and where it came from. Students commonly rely on a combination of evidence such as bank statements, a Guaranteed Investment Certificate from a Canadian financial institution, an education loan sanction letter, proof of tuition already paid and sponsor documents from parents.",
          "We confirm the current requirement from the official source and help you organise the evidence so that it tells a consistent story.",
        ],
      },
      {
        heading: "Limits and changing rules",
        body: [
          "Canada manages the number of study permit applications it accepts, and the rules on attestation letters, work during studies, post-graduation work permits and spouses' eligibility have been revised more than once. Eligibility for a post-graduation work permit depends on your institution and programme, so it should be checked before you accept an offer, not after.",
        ],
      },
    ],
    help: [
      "Profile review and course and DLI shortlisting guidance",
      "Admission application assistance and review of your Letter of Acceptance",
      "Guidance on the attestation letter step and proof-of-funds documentation",
      "Study plan and letter of explanation guidance",
      "Study permit application documentation and pre-departure guidance",
    ],
    documents: [
      "Passport",
      "Letter of Acceptance from a Designated Learning Institution",
      "Provincial or territorial attestation letter, where required",
      "Proof of funds and of the source of those funds",
      "Academic certificates, transcripts and language test results",
      "Study plan or letter of explanation",
    ],
    faqs: [
      { question: "Does every student need a provincial attestation letter?", answer: "Most applicants do, but IRCC publishes exemptions for certain levels and types of study, and these have changed over time. We check the current rules for your programme before you apply." },
      { question: "Can I work while studying in Canada?", answer: "Eligible study permit holders may work off campus within the limit set by IRCC and subject to the conditions on their permit. The limit has changed in the past, so we confirm the current rule rather than quote a figure. You must show you have enough money without working in Canada, so expected earnings cannot be counted as proof of funds." },
      { question: "Does a Letter of Acceptance guarantee a study permit?", answer: "No. The institution decides admission and IRCC decides the study permit separately. An officer assesses your funds, study plan and overall circumstances, and NewVisa cannot guarantee either decision." },
      { question: "Is a Canadian study permit a route to PR?", answer: "A study permit is a temporary permit granted for study. Canadian education and work experience can earn credit under some permanent residence programmes, but that is a separate application with its own criteria and no certainty of selection." },
    ],
    sources: [STUDY_SOURCES.canada, { label: "IRCC — Study in Canada as an international student", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada.html" }],
    lastReviewed: "2026-12-20",
    related: ["/study-visa/australia", "/study-visa/uk"],
  },

  // ------------------------------------------------------------------ Australia
  {
    path: "/study-visa/australia",
    priority: 3,
    pipeline: "study",
    destination: "australia",
    parent: "/study-visa",
    label: "Australia Student Visa",
    title: "Australia Student Visa (Subclass 500) — Help from India",
    description: "Australia student visa (subclass 500) assistance from India: Confirmation of Enrolment, Genuine Student requirement, OSHC and financial capacity documentation.",
    h1: "Australia Student Visa — Subclass 500",
    intro: "The Student visa (subclass 500) lets you stay in Australia to study a registered course full time. The application turns on your enrolment, your finances and how convincingly you meet the Genuine Student requirement.",
    keywords: ["Australia student visa", "Australia subclass 500"],
    audience: [
      "Students enrolling in higher education, vocational (VET) or English language courses in Australia",
      "Applicants packaging more than one course, such as a pathway programme followed by a degree",
      "Students who want help answering the Genuine Student questions carefully and truthfully",
    ],
    sections: [
      {
        heading: "Core requirements for subclass 500",
        bullets: [
          "A Confirmation of Enrolment (CoE) for each course, issued by an education provider registered on CRICOS",
          "Meeting the Genuine Student requirement",
          "Evidence of English language ability at the level set for your course and visa, unless exempt",
          "Evidence of financial capacity for tuition, living costs and travel",
          "Overseas Student Health Cover (OSHC) for the duration of your stay",
          "Meeting health and character requirements",
        ],
      },
      {
        heading: "The Genuine Student requirement",
        body: [
          "The Genuine Student requirement replaced the earlier Genuine Temporary Entrant (GTE) statement, which is now a legacy term. Instead of a free-form essay, the application form asks targeted questions about your current circumstances, why you chose this course and provider, how the course benefits you, and your study and immigration history.",
          "Short answers still need substance. The Department expects specifics — what you compared, why this course follows from your earlier study or work — backed by documents. The Department gives more weight to statements that are supported by evidence, so we work from your actual circumstances.",
        ],
      },
      {
        heading: "From offer to visa application",
        body: [
          "You first receive a Letter of Offer from the provider. Once you accept it and meet the provider's conditions, the provider issues the CoE, and you arrange OSHC for the period the visa will cover. The visa application is then lodged online through ImmiAccount with your CoE details and supporting evidence.",
          "The amount of financial and English evidence the Department asks for at lodgement can vary with your circumstances and your provider. We check what applies to you on the day and prepare the file accordingly.",
        ],
      },
    ],
    help: [
      "Profile review and course and provider shortlisting guidance",
      "Admission application assistance through to the CoE stage",
      "Guidance on your Genuine Student responses, in your own words",
      "Financial capacity documentation and OSHC guidance",
      "Visa application documentation and pre-departure guidance on visa conditions",
    ],
    documents: [
      "Passport",
      "Confirmation of Enrolment for each course",
      "Genuine Student responses and supporting evidence",
      "English language test results, where required",
      "Evidence of financial capacity and of the source of funds",
      "Overseas Student Health Cover policy details",
      "Academic certificates and transcripts",
    ],
    faqs: [
      { question: "Is the GTE statement still required for Australia?", answer: "No. The Genuine Temporary Entrant requirement has been replaced by the Genuine Student requirement, which is assessed through specific questions in the application form and your supporting documents." },
      { question: "Can I work on an Australian student visa?", answer: "Student visa holders may work within the limit set by the Department of Home Affairs while their course is in session. The limit is a visa condition and has changed in the past, so we confirm the current rule when you apply." },
      { question: "Can my spouse or children come with me?", answer: "For most applicants, no. Under the current rules a partner or children can only be included in a subclass 500 application if you meet one of the Department's exemption categories — for example, doctoral (PhD) students and certain government-sponsored or scholarship students — and family members can no longer apply later as subsequent entrants. Where family can be included, the financial capacity and health cover you must show increase." },
      { question: "Does a CoE mean my visa will be granted?", answer: "No. The education provider decides your enrolment, and the Department of Home Affairs decides the visa on your individual circumstances. NewVisa assists with preparation and cannot guarantee either outcome." },
    ],
    sources: [STUDY_SOURCES.australia, { label: "Australian Government — Study Australia", url: "https://www.studyaustralia.gov.au/" }],
    lastReviewed: "2026-12-20",
    related: ["/study-visa/new-zealand", "/study-visa/canada"],
  },

  // ------------------------------------------------------------------ United Kingdom
  {
    path: "/study-visa/uk",
    priority: 3,
    pipeline: "study",
    destination: "uk",
    parent: "/study-visa",
    label: "UK Student Visa",
    title: "UK Student Visa from India — Student Route & CAS Help",
    description: "UK student visa assistance from India: Student route requirements, CAS from a licensed sponsor, financial evidence, English language proof and documents.",
    h1: "UK Student Route Visa for Indian Students",
    intro: "The UK's Student route is a points-based visa built around one document: the Confirmation of Acceptance for Studies issued by your university. We help you reach that stage and prepare the evidence UK Visas and Immigration expects.",
    keywords: ["UK student visa", "UK Student Route"],
    audience: [
      "Students with an offer, or applying for one, from a UK university or college that holds a student sponsor licence",
      "Applicants for undergraduate, taught master's and research programmes",
      "Students who want their financial evidence checked against the route's strict format rules before applying",
    ],
    sections: [
      {
        heading: "How the Student route works",
        body: [
          "The Student route replaced the former Tier 4 (General) student visa, which is now a legacy term. You need an unconditional offer from a licensed student sponsor, which then assigns you a Confirmation of Acceptance for Studies (CAS) — an electronic record with a unique reference number that you quote in your visa application.",
          "You apply online and prove your identity as instructed during the application — typically by giving your fingerprints and photograph at a visa application centre in India — and you may be asked to attend an interview about your course and plans. The application can only be made within the window before your course start date that the rules allow.",
        ],
      },
      {
        heading: "What you must show",
        bullets: [
          "A valid CAS from a licensed student sponsor for a course at an eligible level",
          "Funds for your outstanding course fees and living costs, held for the period and in the form the rules specify",
          "English language ability at the required level, shown in the way your sponsor and the rules accept",
          "A tuberculosis test certificate from an approved clinic — India is on the list of countries whose residents need one for longer stays",
          "An ATAS certificate, if your course is in a subject area that requires one",
          "Parental consent, if you are under the age at which it is required",
        ],
      },
      {
        heading: "Why financial evidence is refused",
        body: [
          "On this route the form of the evidence matters as much as the amount. Statements must come from an acceptable institution, be dated within the permitted period, show the funds held continuously for the required number of days and be in your name or, if you are relying on your parents' money, be accompanied by their written consent and proof of the relationship.",
          "We check your statements, loan letters and sponsor documents against the current published rules before you submit, because an avoidable formatting error can lead to refusal.",
        ],
      },
      {
        heading: "Costs and conditions to plan for",
        body: [
          "Alongside the visa application you pay the Immigration Health Surcharge, which gives access to the National Health Service during your stay. Work during term time is restricted by a condition on your visa, and the rules on bringing dependants are limited to certain course types. After completing an eligible course you may be able to apply for the separate Graduate route; its length and conditions are set by the Home Office and we confirm the current position for you.",
        ],
      },
    ],
    help: [
      "Profile review and course and university shortlisting guidance",
      "University application assistance, including personal statement guidance",
      "Pre-CAS document review and credibility interview preparation",
      "Financial evidence review against the Student route rules",
      "Visa application documentation and pre-departure guidance",
    ],
    documents: [
      "Passport",
      "CAS reference number and the qualifications listed on your CAS",
      "Financial evidence in the required format, with parental consent where the funds are your parents'",
      "English language evidence, as stated on your CAS",
      "Tuberculosis test certificate",
      "ATAS certificate, where required",
    ],
    faqs: [
      { question: "What is a CAS and who issues it?", answer: "A Confirmation of Acceptance for Studies is an electronic record your university or college assigns once you hold an unconditional offer and have met its conditions. Only institutions holding a student sponsor licence can issue one." },
      { question: "Do I need IELTS for a UK student visa?", answer: "You must prove English at the level the route requires. For degree-level study, sponsors can assess this themselves and may accept other evidence; in other cases an approved Secure English Language Test is needed. Your CAS records how your English was assessed." },
      { question: "Can I bring my family on a UK Student visa?", answer: "Only students on certain courses can bring a partner or children as dependants, and the rules have been tightened. We check whether your course qualifies under the current rules." },
      { question: "Who decides my admission and my visa?", answer: "The university decides whether to offer you a place and assign a CAS. UK Visas and Immigration, part of the Home Office, decides the visa. NewVisa is an independent consultancy and cannot guarantee either decision." },
    ],
    sources: [
      STUDY_SOURCES.uk,
      { label: "GOV.UK — Financial evidence for Student and Child Student route applicants", url: "https://www.gov.uk/guidance/financial-evidence-for-student-and-child-student-route-applicants" },
      { label: "GOV.UK — Tuberculosis tests for visa applicants", url: "https://www.gov.uk/tb-test-visa" },
    ],
    lastReviewed: "2026-12-20",
    related: ["/study-visa/usa", "/study-visa/germany"],
  },

  // ------------------------------------------------------------------ United States
  {
    path: "/study-visa/usa",
    priority: 3,
    pipeline: "study",
    destination: "usa",
    parent: "/study-visa",
    label: "USA F-1 Student Visa",
    title: "USA F-1 Student Visa from India — I-20 & Interview Help",
    description: "USA F-1 student visa assistance from India: Form I-20 from an SEVP-approved school, SEVIS registration, DS-160 guidance and visa interview preparation.",
    h1: "F-1 Student Visa for the United States",
    intro: "The F-1 is the visa for full-time academic study in the United States. The application normally includes an in-person interview with a consular officer, so preparation matters as much as paperwork.",
    keywords: ["USA F-1 student visa"],
    audience: [
      "Students admitted to, or applying to, US universities and colleges for bachelor's, master's or doctoral study",
      "Applicants who have received a Form I-20 and need to prepare for the consular interview",
      "Students who were refused previously and want to understand how to present their case accurately",
    ],
    sections: [
      {
        heading: "The F-1 process step by step",
        bullets: [
          "Admission to a school certified by the Student and Exchange Visitor Program (SEVP).",
          "The school issues Form I-20, the Certificate of Eligibility for Nonimmigrant Student Status, and creates your record in SEVIS.",
          "You pay the SEVIS I-901 fee and keep the receipt.",
          "You complete the DS-160 online nonimmigrant visa application and pay the visa application fee.",
          "You book and attend your appointments, including the visa interview at the US Embassy or a Consulate in India.",
        ],
      },
      {
        heading: "What the consular officer looks for",
        body: [
          "An F-1 visa is a nonimmigrant visa, granted for a temporary stay to study. The officer must be satisfied that you are a genuine full-time student at an SEVP-certified school, that you have sufficient funds for your tuition and living costs, and that you maintain a residence abroad which you have no intention of giving up.",
          "Much of that judgement rests on your DS-160 and your interview, so you need to be able to explain your choice of school and programme, your funding and your plans clearly and in your own words.",
        ],
      },
      {
        heading: "Interview preparation",
        body: [
          "We do not hand out scripted answers — rehearsed lines are easy to spot and work against you. Preparation means making sure you understand your own case: why this programme, how it connects to what you studied, who is paying and from what income or savings, and what you plan to do afterwards. We run mock interviews and check that what you say matches your DS-160 and I-20.",
        ],
      },
      {
        heading: "Accuracy on the DS-160",
        body: [
          "The DS-160 is a signed declaration. Travel history, earlier refusals, relatives in the United States and social media identifiers must be answered completely and truthfully; inconsistencies can lead to refusal and, where there is misrepresentation, to longer-term consequences. The US Embassy in India also instructs F visa applicants to set their social media accounts to public for vetting. We review the form with you before you submit it.",
        ],
      },
    ],
    help: [
      "Profile review and programme and school shortlisting guidance",
      "Admission application assistance and statement of purpose guidance",
      "Financial documentation guidance for the I-20 and the interview",
      "DS-160 review and appointment guidance",
      "Mock visa interviews and pre-departure guidance",
    ],
    documents: [
      "Passport",
      "Form I-20 signed by you and the school official",
      "SEVIS I-901 fee receipt",
      "DS-160 confirmation page and appointment confirmation",
      "Academic transcripts, certificates and standardised test scores your school required",
      "Financial evidence supporting the funding shown on your I-20",
    ],
    faqs: [
      { question: "What is Form I-20?", answer: "It is the Certificate of Eligibility issued by an SEVP-certified school once it has admitted you and reviewed your funding. You need it to pay the SEVIS fee, apply for the visa and enter the United States." },
      { question: "How early can I apply for an F-1 visa?", answer: "The Department of State sets how far ahead of your programme start date a visa can be issued and how early you may enter the country. Appointment availability in India varies through the year, so we advise applying as soon as you hold your I-20." },
      { question: "Can I work on an F-1 visa?", answer: "Work is restricted. On-campus employment is permitted within limits, and off-campus work is not allowed in the first academic year; after that it requires authorisation such as Curricular or Optional Practical Training under rules set by the US authorities. Your school's designated school official is the first point of contact." },
      { question: "Can NewVisa guarantee my F-1 visa or interview slot?", answer: "No. The school decides admission and the consular officer decides the visa at interview. Appointments are released by the US visa appointment system, not by us. NewVisa is a private consultancy and is not affiliated with the US Government." },
    ],
    sources: [
      STUDY_SOURCES.usa,
      { label: "U.S. Department of Homeland Security — Students and the Form I-20", url: "https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20" },
      { label: "USCIS — Students and Employment", url: "https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/students-and-employment" },
      { label: "U.S. Embassy & Consulates in India — Visas", url: "https://in.usembassy.gov/visas/" },
    ],
    lastReviewed: "2026-12-20",
    related: ["/study-visa/uk", "/study-visa/canada"],
  },

  // ------------------------------------------------------------------ Germany
  {
    path: "/study-visa/germany",
    priority: 3,
    pipeline: "study",
    destination: "germany",
    parent: "/study-visa",
    label: "Germany Student Visa",
    title: "Germany Student Visa from India — APS & Blocked Account",
    description: "Germany student visa assistance from India: university admission, APS certificate, blocked account proof of funds and student residence permit after arrival.",
    h1: "Germany Student Visa & Residence Permit for Study",
    intro: "Studying in Germany involves two permissions: a national visa issued in India to enter the country, and a residence permit for study obtained after you arrive. We help you prepare for both, starting with the APS certificate.",
    keywords: ["Germany student visa", "Germany student residence permit"],
    audience: [
      "Indian graduates applying for master's programmes at German universities",
      "School leavers considering bachelor's study, including through a preparatory course (Studienkolleg)",
      "Applicants to English-taught or German-taught programmes who need the visa file prepared in the correct order",
    ],
    sections: [
      {
        heading: "The order of steps for Indian applicants",
        bullets: [
          "APS certificate — the Academic Evaluation Centre (APS) in India verifies your academic documents. The certificate is required for the student visa and is requested by many universities at the application stage. Master's applicants in certain fields must also sit APS India's digital test (dMAT) before the certificate is issued.",
          "University admission — you apply to the university directly or through uni-assist, depending on the institution, and receive a letter of admission.",
          "Proof of financial means — most commonly a blocked account (Sperrkonto) holding the amount set by the German authorities, which is revised periodically.",
          "Health insurance — cover valid from your intended date of arrival in Germany.",
          "National visa — you apply for a visa for the purpose of study online through the German Consular Services Portal and then attend an on-site appointment in India.",
        ],
      },
      {
        heading: "Student visa and student residence permit",
        body: [
          "The visa issued in India is an entry visa valid for a limited period. After arrival you register your address and apply to the local foreigners' authority (Ausländerbehörde) for a residence permit for the purpose of study, because the visa may not cover the whole of your stay.",
          "If you have applied but do not yet have an admission letter, or must first complete a language or preparatory course, a visa for study applicants or for study preparation may apply instead. We tell you which category fits your situation.",
        ],
      },
      {
        heading: "Language of instruction",
        body: [
          "The language evidence you need follows the language of your programme. German-taught courses require a recognised German certificate at the level the university sets; English-taught courses require an accepted English test. The German missions in India also publish the language level they expect and the certificates they recognise — some online or at-home tests are not accepted — so check the mission's checklist as well as your university's requirement. Some German is still valuable for daily life and part-time work, even on an English-taught programme.",
        ],
      },
      {
        heading: "Proof of financial means",
        body: [
          "A blocked account releases a fixed monthly sum once you are in Germany, which is why it is the form of proof most applicants use. Alternatives accepted by the German missions in India include a German or EU scholarship or a formal declaration of commitment from a sponsor resident in Germany. We explain the options; the choice of provider and the funds remain yours.",
        ],
      },
    ],
    help: [
      "Profile review and programme and university shortlisting guidance",
      "APS application guidance and education document review",
      "University and uni-assist application assistance, including motivation letter guidance",
      "Blocked account and financial documentation guidance",
      "National visa documentation, appointment guidance and post-arrival residence permit guidance",
    ],
    documents: [
      "Passport",
      "APS certificate",
      "Letter of admission from the German university",
      "Proof of financial means, such as blocked account confirmation",
      "Language certificate matching the language of instruction",
      "Academic certificates and transcripts",
      "Health insurance cover and a motivation letter",
    ],
    faqs: [
      { question: "Is the APS certificate mandatory for Indian students?", answer: "Yes, for most applicants. The German missions in India require an APS certificate for student visa applications, with limited exemptions — for example for doctoral study — published by the German missions and APS India. Because verification takes time, it should be the first step you start." },
      { question: "Do I need to know German to study in Germany?", answer: "Not for an English-taught programme, where a recognised English certificate meets the requirement. German-taught programmes and preparatory courses need German at the level the university specifies." },
      { question: "Can I work while studying in Germany?", answer: "International students may work only within the limits set in German residence law. The limits have been revised before, so we confirm the current rule from the official source. Expected earnings do not replace proof of financial means." },
      { question: "Who decides whether I get admission and a visa?", answer: "The university decides admission. The German Embassy or Consulate decides the visa, and the foreigners' authority in Germany decides the residence permit. NewVisa cannot guarantee any of these decisions and does not represent any university." },
    ],
    sources: [
      { label: "German Missions in India — Visa for studies, preparatory college and language courses", url: "https://india.diplo.de/in-en/service/2756350-2756350" },
      { label: "German Missions in India — National visa", url: "https://india.diplo.de/in-en/service/2755482-2755482" },
      { label: "Academic Evaluation Centre (APS) India", url: "https://aps-india.de/" },
    ],
    lastReviewed: "2026-12-20",
    related: ["/germany/opportunity-card", "/study-visa/uk"],
  },

  // ------------------------------------------------------------------ New Zealand
  {
    path: "/study-visa/new-zealand",
    priority: 3,
    pipeline: "study",
    destination: "new-zealand",
    parent: "/study-visa",
    label: "New Zealand Student Visa",
    title: "New Zealand Student Visa from India — Application Help",
    description: "New Zealand student visa assistance from India: offer of place from an approved education provider, evidence of funds, health and character documentation.",
    h1: "New Zealand Student Visa for Indian Students",
    intro: "To study full time in New Zealand for longer than a short course, you need a student visa from Immigration New Zealand. We help you secure an offer of place and document your funds, health and character.",
    keywords: ["New Zealand student visa"],
    audience: [
      "Students applying to New Zealand universities, institutes of technology and private training establishments",
      "Applicants for diploma, bachelor's, postgraduate and master's programmes",
      "Families funding a student who need to show clearly where the money has come from",
    ],
    sections: [
      {
        heading: "What Immigration New Zealand requires",
        bullets: [
          "An offer of place from an education provider approved to enrol international students, for an approved course",
          "Evidence that tuition fees have been paid or can be paid, as the instructions for your case require",
          "Sufficient funds to live on during your stay, and the means to leave New Zealand at the end of it",
          "Meeting health requirements, which may include a chest X-ray or medical examination",
          "Meeting character requirements, including police certificates where requested",
          "Being a genuine applicant who intends to study and to comply with your visa conditions",
          "Acceptable medical and travel insurance for the length of your stay",
        ],
      },
      {
        heading: "Showing your funds",
        body: [
          "For applicants from India, most questions arise over money: not just how much there is, but how long it has been held and how it was earned. Recently deposited sums, borrowed funds and sponsor contributions all need a paper trail — income records, loan sanction documents, or evidence of the sale or maturity that produced them.",
          "Immigration New Zealand may verify what you submit. We help you assemble a financial file that is complete and accurate before you apply, including a clear explanation letter where the picture is not obvious from the statements alone.",
        ],
      },
      {
        heading: "Applying and what your visa allows",
        body: [
          "Applications are made online. A student visa is normally tied to the provider, course and location named on it. Changing your course or study location with the same provider usually means applying for a variation of conditions, while changing provider generally means applying for a new student visa. Whether you may work part time depends on your course and visa conditions, and which visas a partner or children can apply for on the basis of your study depends on the qualification you are studying.",
          "Post-study work visas are a separate application and are only available after certain qualifications. If that matters to your plans, we check your course against the published criteria before you accept the offer.",
        ],
      },
    ],
    help: [
      "Profile review and course and provider shortlisting guidance",
      "Admission application assistance through to the offer of place",
      "Financial documentation and explanation letter guidance",
      "Statement of purpose guidance and student visa application documentation",
      "Pre-departure guidance on visa conditions and insurance",
    ],
    documents: [
      "Passport and acceptable photographs",
      "Offer of place from an approved education provider",
      "Evidence of tuition fee payment or of funds to pay",
      "Evidence of living-cost funds and of their source",
      "Medical and chest X-ray certificates, and police certificates, where required",
      "Academic certificates, transcripts and English language results",
    ],
    faqs: [
      { question: "Do I have to pay tuition fees before applying?", answer: "Immigration New Zealand needs evidence about your tuition fees, and in some cases allows payment to be made after an approval in principle rather than at the outset. We confirm which arrangement applies to your application." },
      { question: "Can I work on a New Zealand student visa?", answer: "Many student visas carry a condition allowing part-time work during study and full-time work in scheduled holidays, depending on the course. The permitted hours are set by Immigration New Zealand and stated on your visa." },
      { question: "Will I get a post-study work visa?", answer: "Only certain qualifications make you eligible to apply, and the length and conditions are set by Immigration New Zealand. It is a separate application decided on its own criteria, and we cannot promise it." },
      { question: "Does an offer of place guarantee a student visa?", answer: "No. The education provider decides admission, and Immigration New Zealand decides the visa on your individual circumstances. NewVisa provides assistance and is not part of either." },
    ],
    sources: [
      { label: "Immigration New Zealand — Study", url: "https://www.immigration.govt.nz/study/" },
      { label: "Immigration New Zealand — Fee Paying Student Visa", url: "https://www.immigration.govt.nz/visas/fee-paying-student-visa/" },
    ],
    lastReviewed: "2026-12-20",
    related: ["/study-visa/australia", "/study-visa/canada"],
  },
];
