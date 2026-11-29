import { AccountActions } from "./account-actions";
import { Logo } from "./logo";
import { MainNav } from "./main-nav";
import { getContent } from "@/lib/content/store";
import { buildNav } from "./nav-config";

// Kept free of request data so marketing pages stay statically rendered (SEO, §11);
// the signed-in state is resolved client-side in AccountActions.
export async function SiteHeader() {
  const { countries } = await getContent();
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:shadow">
        Skip to content
      </a>
      <div className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center gap-4 px-4 sm:px-6 2xl:gap-10">
        <Logo height={58} className="shrink-0 max-md:[&_img]:!h-[46px]" />
        <MainNav groups={buildNav(countries)} />
        <div className="ml-auto hidden shrink-0 items-center xl:flex">
          <AccountActions />
        </div>
      </div>
    </header>
  );
}
