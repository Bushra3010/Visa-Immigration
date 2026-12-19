import type { Metadata } from "next";
import { Libre_Baskerville, Lato } from "next/font/google";
import { Analytics } from "@/components/site/analytics";
import { site } from "@/lib/site";
import "./globals.css";

// Single typeface for every page (matches the MakeMyTrip-style design reference).
// Lato ships 300/400/700/900: Tailwind medium→400, semibold/bold→700, extrabold/black→900.
const lato = Lato({ variable: "--font-lato", subsets: ["latin"], weight: ["300", "400", "700", "900"], display: "swap" });
// Serif display face for the phone design's headings.
const libre = Libre_Baskerville({ variable: "--font-libre", subsets: ["latin"], weight: ["700"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Visa & Immigration`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_IN" },
  // Google Search Console ownership check (Change Brief §9); set the token from Search Console → Settings → Ownership.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lato.variable} ${libre.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
