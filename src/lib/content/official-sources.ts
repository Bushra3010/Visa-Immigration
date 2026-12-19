/**
 * Official government sources per destination (Change Brief §3). Linked from
 * country pages so visitors can confirm current requirements, fees and
 * processing times at the source. Countries added in the CMS without an entry
 * show a general "check the official website" note instead.
 */
export type OfficialSource = { label: string; href: string };

export const OFFICIAL_SOURCES: Record<string, OfficialSource[]> = {
  canada: [
    { label: "Immigration, Refugees and Citizenship Canada (IRCC)", href: "https://www.canada.ca/en/immigration-refugees-citizenship.html" },
    { label: "IRCC fee list", href: "https://ircc.canada.ca/english/information/fees/fees.asp" },
  ],
  australia: [
    { label: "Department of Home Affairs — Immigration and citizenship", href: "https://immi.homeaffairs.gov.au/" },
    { label: "Visa fees and charges", href: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/fees-and-charges" },
  ],
  uk: [
    { label: "GOV.UK — Visas and immigration", href: "https://www.gov.uk/browse/visas-immigration" },
    { label: "UK visa fees", href: "https://www.gov.uk/government/publications/visa-regulations-revised-table" },
  ],
  usa: [
    { label: "U.S. Department of State — U.S. visas", href: "https://travel.state.gov/content/travel/en/us-visas.html" },
    { label: "U.S. Citizenship and Immigration Services (USCIS)", href: "https://www.uscis.gov/" },
  ],
  germany: [
    { label: "Federal Foreign Office — Visa services", href: "https://www.auswaertiges-amt.de/en/visa-service" },
    { label: "Make it in Germany (official portal for skilled workers)", href: "https://www.make-it-in-germany.com/en/" },
  ],
  "new-zealand": [{ label: "Immigration New Zealand", href: "https://www.immigration.govt.nz/" }],
  uae: [
    { label: "UAE Government portal — Visas and Emirates ID", href: "https://u.ae/en/information-and-services/visa-and-emirates-id" },
    { label: "Federal Authority for Identity, Citizenship, Customs & Port Security (ICP)", href: "https://icp.gov.ae/en/" },
  ],
  europe: [{ label: "European Commission — Schengen visa policy", href: "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en" }],
};

/** Application steps shown on every country page, in the same order everywhere. */
export const APPLICATION_STEPS = [
  { title: "Free eligibility assessment", text: "Share your profile online; a counsellor reviews it and gives preliminary guidance." },
  { title: "Consultation and written quote", text: "Agree the visa route, document checklist, timeline and charges before any work starts." },
  { title: "Documents", text: "Upload documents to your secure client portal; our team checks them for completeness." },
  { title: "Application and submission", text: "We prepare and review the application with you; it is submitted to the authority or its official visa centre." },
  { title: "Biometrics and interview", text: "Attend biometrics or an interview if the authority requires one." },
  { title: "Decision and next steps", text: "The authority decides. We explain the outcome and help you plan your next steps." },
];

export const PROCESSING_NOTE =
  "All processing times are indicative only. They are set by the destination government, change often, and depend on your individual case. They are not guaranteed by NewVisa or by the authority.";
