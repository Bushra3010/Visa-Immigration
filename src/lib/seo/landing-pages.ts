import { P1_PAGES } from "./pages/p1-skilled";
import { P2_PAGES } from "./pages/p2-visitor";
import { P3_PAGES } from "./pages/p3-study";
import { P4_PAGES, P5_PAGES } from "./pages/p4-corporate-p5-evisa";
import type { LandingPage } from "./types";

/** Every landing page, in the brief's commercial priority order (P1 → P5). */
export const LANDING_PAGES: LandingPage[] = [...P1_PAGES, ...P2_PAGES, ...P3_PAGES, ...P4_PAGES, ...P5_PAGES];

const BY_PATH = new Map(LANDING_PAGES.map((p) => [p.path, p]));

export const landingPage = (path: string) => BY_PATH.get(path);

export const landingChildren = (path: string) => LANDING_PAGES.filter((p) => p.parent === path);

/**
 * A page is indexable only once its copy has been checked against the
 * official sources and the review date recorded (brief §13). Unreviewed pages
 * still render so they can be proof-read, but are `noindex`, stay out of the
 * sitemap, and on the production site are not linked from navigation or
 * other pages.
 */
export const isReviewed = (page: LandingPage) => Boolean(page.lastReviewed);

/** Whether other pages may link to this one: always in development, only once reviewed in production. */
export const isLinkable = (page: LandingPage) => isReviewed(page) || process.env.NODE_ENV !== "production";

/** Explicit `related` pages and (for hubs) children, de-duplicated. */
export function linkedPages(page: LandingPage): LandingPage[] {
  const paths = [...landingChildren(page.path).map((p) => p.path), ...(page.related ?? [])];
  return [...new Set(paths)]
    .filter((p) => p !== page.path)
    .map(landingPage)
    .filter((p): p is LandingPage => !!p && isLinkable(p));
}

/** Linkable landing pages for a destination country slug (shown on /countries/[slug]). */
export const landingPagesForDestination = (slug: string) => LANDING_PAGES.filter((p) => p.destination === slug && isLinkable(p));

/** Hub pages for site navigation, one per priority group. */
export const LANDING_HUBS = [
  "/australia/skilled-migration",
  "/canada-pr",
  "/germany/opportunity-card",
  "/tourist-visa",
  "/study-visa",
  "/corporate-immigration",
  "/evisa",
];

/** Linkable hub pages as nav / footer links. */
export const landingHubLinks = () =>
  LANDING_HUBS.map(landingPage)
    .filter((p): p is LandingPage => !!p && isLinkable(p))
    .map((p) => ({ href: p.path, label: p.label }));

export const PRIORITY_LABELS: Record<LandingPage["priority"], string> = {
  1: "Skilled immigration & PR",
  2: "Tourist & visitor visas",
  3: "Study visas",
  4: "Corporate immigration & ICT",
  5: "E-visas & travel authorisations",
};
