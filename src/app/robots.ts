import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/crm", "/dashboard", "/api", "/checkout", "/client", "/pay", "/auth", "/flights/book", "/hotels/book", "/flight-hotel/book"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
