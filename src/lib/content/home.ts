import type { Faq } from "./countries";

/** Assess → Consult → Apply → Track (Change Brief §1). Shared by the homepage and /process. */
export const PROCESS_STEPS = [
  {
    key: "assess",
    title: "Assess",
    summary: "Complete the free online eligibility assessment in about five minutes.",
    detail:
      "Tell us about your goals, education, work experience and language scores. A counsellor reviews every assessment personally and gives you preliminary guidance on the routes worth exploring. This is not a decision on your eligibility.",
  },
  {
    key: "consult",
    title: "Consult",
    summary: "Discuss your options, documents and costs with a counsellor.",
    detail:
      "In a phone, video or office consultation your counsellor explains suitable visa routes, the documents you will need, realistic timelines, and the government fees and our professional charges — quoted separately and in writing before you commit.",
  },
  {
    key: "apply",
    title: "Apply",
    summary: "Upload documents securely; we check, prepare and review your file.",
    detail:
      "Once you register as a client you upload documents to a private, access-controlled portal — never by ordinary email. Our documentation team checks them, prepares your application and reviews it with you before it is submitted to the authority or its official visa application centre.",
  },
  {
    key: "track",
    title: "Track",
    summary: "Follow progress in your client portal until a decision is made.",
    detail:
      "Your client portal shows your application milestones, document status, payments and receipts, and messages from your counsellor. The decision itself is made only by the relevant government authority; we help you with the next steps either way.",
  },
] as const;

export const HOME_FAQS: Faq[] = [
  {
    question: "Is the eligibility assessment really free?",
    answer: "Yes. The online assessment is free, and a counsellor reviews every submission. The result is preliminary guidance only — it is not a confirmation of eligibility or a visa decision.",
  },
  {
    question: "Can NewVisa guarantee my visa?",
    answer: "No. No consultant can guarantee a visa. Decisions are made solely by the relevant government authorities. We help you choose a suitable route and submit a complete, accurate application.",
  },
  {
    question: "How much do your services cost?",
    answer: "Government fees are set by each authority and are paid to them (directly or through their official visa centre). Our professional service charges depend on the visa route and are quoted to you in writing, separately from government fees, before you sign up.",
  },
  {
    question: "How do I share my documents safely?",
    answer: "After registration you upload documents to your private client portal, where only you and the staff handling your case can see them. Please do not send passports, bank statements or other sensitive documents through the enquiry form or ordinary email.",
  },
  {
    question: "How long does a visa take?",
    answer: "Processing times are set by the authorities and change often. Any timeline we share is indicative only, based on the latest official information, and is not guaranteed.",
  },
];
