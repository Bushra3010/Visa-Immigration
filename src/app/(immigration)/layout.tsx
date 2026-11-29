import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { MobileTabBar } from "@/components/site/mobile-tab-bar";
import { FloatingContact } from "@/components/site/floating-contact";

/** Same header, footer and contact shortcuts as the rest of the site (Change Brief §2, §7). */
export default function ImmigrationLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingContact />
      <MobileTabBar />
    </>
  );
}
