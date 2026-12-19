import { SERVICE_NAV } from "@/lib/content/categories";
import { TRAVEL_ENABLED } from "@/lib/features";
import { landingHubLinks } from "@/lib/seo/landing-pages";

export type NavGroup = { label: string; href?: string; items?: { href: string; label: string; description?: string }[] };

/** Primary navigation (PRD §5.1), grouped so it fits on one row. Countries come from the CMS. */
export const buildNav = (countries: { slug: string; name: string }[]): NavGroup[] => [
  // Priority services from the SEO brief (P1 skilled & PR first). Empty until pages are reviewed on the live site.
  ...(landingHubLinks().length > 0 ? [{ label: "Services", items: landingHubLinks() }] : []),
  {
    label: "Immigration",
    items: [
      { href: "/immigration", label: "Immigration overview" },
      { href: "/visa", label: "Visa Services" },
      ...SERVICE_NAV.map((s) => ({ href: s.href, label: s.label })),
    ],
  },
  {
    label: "Countries",
    items: [...countries.map((c) => ({ href: `/countries/${c.slug}`, label: c.name })), { href: "/countries", label: "All destinations" }],
  },
  ...(TRAVEL_ENABLED
    ? [{
        label: "Travel",
        items: [
          { href: "/flights", label: "Flight Booking" },
          { href: "/hotels", label: "Hotel Booking" },
          { href: "/flight-hotel", label: "Flight + Hotel" },
        ],
      }]
    : []),
  { label: "About Us", href: "/about" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact Us", href: "/contact" },
];
