import { SERVICE_NAV } from "@/lib/content/categories";
import { landingHubLinks } from "@/lib/seo/landing-pages";

export type NavGroup = {
  label: string;
  href?: string;
  items?: { href: string; label: string; description?: string }[];
  /** Rendered as a filled button so the main conversion action stands out. */
  highlight?: boolean;
};

/**
 * Primary navigation (Change Brief §2):
 * Home | About Us | Countries | Visa Services | Eligibility Assessment | Our Process | Contact Us | Client Login.
 * "Client Login" is rendered by <AccountActions /> so it can switch to "My account" when signed in.
 * Countries come from the CMS.
 */
export const buildNav = (countries: { slug: string; name: string }[]): NavGroup[] => [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Countries",
    items: [...countries.map((c) => ({ href: `/countries/${c.slug}`, label: c.name })), { href: "/countries", label: "All destinations" }],
  },
  {
    label: "Visa Services",
    items: [{ href: "/visa", label: "All visa services" }, { href: "/corporate-mobility", label: "Corporate & B2B Mobility" }, ...SERVICE_NAV.map((s) => ({ href: s.href, label: s.label }))],
  },
  // Priority services from the SEO brief (P1 skilled & PR first). Empty until pages are reviewed on the live site.
  ...(landingHubLinks().length > 0 ? [{ label: "Popular Routes", items: landingHubLinks() }] : []),
  { label: "Our Process", href: "/process" },
  { label: "Contact Us", href: "/contact" },
  { label: "Eligibility Assessment", href: "/eligibility", highlight: true },
];
