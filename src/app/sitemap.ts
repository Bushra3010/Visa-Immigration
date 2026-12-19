import type { MetadataRoute } from "next";
import { SERVICE_NAV } from "@/lib/content/categories";
import { getContent } from "@/lib/content/store";
import { LANDING_PAGES, isReviewed } from "@/lib/seo/landing-pages";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { countries, services } = await getContent();
  const url = (path: string) => `${site.url}${path}`;
  const staticPages = ["", "/immigration", "/countries", "/visa", "/eligibility", "/consultation", "/process", "/about", "/contact", "/faqs", "/terms", "/privacy", "/refund-policy", "/grievance"];
  return [
    ...staticPages.map((p) => ({ url: url(p), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    // SEO landing pages are listed only once reviewed against official sources; P1 pages rank highest.
    ...LANDING_PAGES.filter(isReviewed).map((p) => ({ url: url(p.path), lastModified: p.lastReviewed, changeFrequency: "monthly" as const, priority: p.priority === 1 ? 0.9 : 0.8 })),
    ...SERVICE_NAV.map((s) => ({ url: url(s.href), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...countries.map((c) => ({ url: url(`/countries/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...services.map((s) => ({ url: url(`/visa/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
