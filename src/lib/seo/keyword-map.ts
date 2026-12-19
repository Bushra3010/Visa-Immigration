import { LANDING_PAGES, PRIORITY_LABELS, isReviewed } from "./landing-pages";
import { PIPELINES } from "./pipelines";

/**
 * Keyword → landing-page map (brief §12). One row per keyword per page.
 * Search volume, CPC, competition and match type are left blank on purpose:
 * they must come from Google Keyword Planner / Search Console, never be
 * estimated here. docs/seo/keyword-map.csv is generated from this — refresh
 * it with `UPDATE_SEO_MAP=1 npx vitest run tests/seo.test.ts`.
 */
const COLUMNS = [
  "keyword", "cluster", "country", "route", "audience_pipeline", "priority", "landing_page", "page_status", "also_mapped_to",
  "intent", "match_type", "est_monthly_searches", "cpc_range", "competition", "data_source", "data_date",
];

const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function keywordMapCsv(): string {
  const pagesByKeyword = new Map<string, string[]>();
  for (const page of LANDING_PAGES) {
    for (const k of page.keywords) pagesByKeyword.set(k.toLowerCase(), [...(pagesByKeyword.get(k.toLowerCase()) ?? []), page.path]);
  }
  const rows = LANDING_PAGES.flatMap((page) =>
    page.keywords.map((keyword) => [
      keyword,
      PRIORITY_LABELS[page.priority],
      page.destination ?? "",
      page.label,
      PIPELINES[page.pipeline].team,
      `P${page.priority}`,
      page.path,
      isReviewed(page) ? `reviewed ${page.lastReviewed}` : "draft - not reviewed",
      (pagesByKeyword.get(keyword.toLowerCase()) ?? []).filter((p) => p !== page.path).join(" | "),
      "", "", "", "", "", "", "",
    ]),
  );
  return [COLUMNS, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";
}
