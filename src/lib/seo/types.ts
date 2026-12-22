import type { Faq } from "@/lib/content/countries";

/**
 * SEO landing pages from the "Final SEO Keyword & Lead-Generation Brief"
 * (18 Dec 2026). Commercial priority is fixed: P1 skilled immigration & PR →
 * P2 tourist / visitor → P3 study → P4 corporate / ICT → P5 e-visas.
 *
 * Guardrails every page must follow (brief §13):
 *  - only describe services NewVisa offers today; no future features;
 *  - no guaranteed approval / success / job / nomination / appointment / speed;
 *  - never imply NewVisa is a government body, embassy, visa centre or law firm;
 *  - no fees, quotas, cut-off scores or processing times (they change) — point
 *    to the official source instead;
 *  - use official route names; note legacy terms as legacy.
 */

/** CRM pipeline a page's enquiries are routed to (brief §10). */
export type Pipeline = "skilled" | "canada-pr" | "visitor" | "study" | "corporate" | "evisa";

export type LandingSection = {
  heading: string;
  /** Paragraphs. */
  body?: string[];
  bullets?: string[];
};

export type LandingPage = {
  /** Site path without trailing slash: one or two segments, e.g. "/canada-pr", "/australia/subclass-189". */
  path: string;
  priority: 1 | 2 | 3 | 4 | 5;
  pipeline: Pipeline;
  /** Destination slug stored on the lead (matches CMS country slugs where one exists, e.g. "australia", "europe"). */
  destination?: string;
  /** Short name for breadcrumbs, cards and links. */
  label: string;
  /** <title> — primary keyword first, under ~60 characters; the site name is appended automatically. */
  title: string;
  /** Meta description, ~140–160 characters. */
  description: string;
  h1: string;
  /** One or two sentences under the H1. */
  intro: string;
  /** Keywords from the brief this page targets (used for the keyword → page map, not rendered as meta keywords). */
  keywords: string[];
  /** Who the page is for. */
  audience: string[];
  sections: LandingSection[];
  /** What NewVisa does for the client on this route. */
  help: string[];
  documents?: string[];
  faqs: Faq[];
  /** Official government sources the copy must be checked against. Pages show `label` as plain text; `url` is for internal review and is never rendered. */
  sources: { label: string; url: string }[];
  /**
   * ISO date the copy was last verified against `sources` by the business.
   * Until it is set the page renders but is `noindex` and left out of the
   * sitemap (brief §13: verify before publication, record the review date).
   */
  lastReviewed?: string;
  /** Path of the hub page this page sits under (breadcrumb + "back to" link). */
  parent?: string;
  /** Paths of other landing pages to cross-link. Children of a hub are linked automatically. */
  related?: string[];
};
