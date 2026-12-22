export const site = {
  name: "NewVisa Global Odyssey",
  tagline: "Your Global Journey. Strategically Guided.",
  description:
    "Delhi-based visa and immigration consultancy for study, work, visitor, residency and investment visas — check your eligibility, book a consultation and track your case online.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    email: "info@newvisa.io",
    /** Employers, HR teams and partners (shown on /corporate-mobility). */
    corporateEmail: "corporate@newvisa.io",
    phone: "+91 81300 91200",
    /** WhatsApp chat number (international format). Confirm it is registered on WhatsApp Business. */
    whatsapp: "+91 81300 91200",
    hours: "Monday to Saturday, 10:00 am – 7:00 pm IST",
    address: {
      lines: ["B-7/172, Ground Floor", "Rohini Sector 17"],
      city: "New Delhi",
      postalCode: "110089",
      state: "Delhi",
      country: "India",
    },
  },
  /** Public business registration details (shown in the footer, About and Contact pages). */
  business: {
    tradeName: "New Visa Global Odyssey",
    legalName: "Rohit Grover",
    proprietor: "Rohit Grover",
    constitution: "Proprietorship",
    gstin: "07AQUPG7824J1Z9",
    udyam: "UDYAM-DL-04-0061196",
    enterpriseType: "Micro",
  },
  /** Scope of Services & Legal Representation clause (developer brief §1): footer and Terms. Keep the wording as approved. */
  legalScope:
    "New Visa Global Odyssey is an India-based visa, travel, and global mobility consultancy. We provide documentation assistance, application coordination, and administrative guidance. We are not a law firm and do not provide formal legal opinions or courtroom/tribunal representation under foreign jurisdictions. Where regulated legal advice, statutory representation, or appeals are required under destination-country law (such as CICC, MARA, IAA/OISC, or state/federal bar rules), such matters are coordinated strictly through independent, duly licensed overseas attorneys or regulated immigration practitioners.",
  /** Official social profiles. */
  social: {
    linkedin: "https://www.linkedin.com/company/newvisa-global-odyssey/",
    instagram: "https://www.instagram.com/newvisa.llp/",
  },
};

/** Single-line postal address, e.g. for the footer. */
export const siteAddress = [...site.contact.address.lines, `${site.contact.address.city} ${site.contact.address.postalCode}`].join(", ");

/** tel: link for the main phone number. */
export const telHref = `tel:${site.contact.phone.replace(/\s/g, "")}`;

/** wa.me chat link with an optional pre-filled message. */
export function whatsappHref(message = "Hello NewVisa, I'd like help with a visa enquiry.") {
  return `https://wa.me/${site.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
