import type { Metadata } from "next";
import Image from "next/image";
import { ToastProvider } from "@/components/crm/toast";
import { site, telHref } from "@/lib/site";
import logo from "../../../../public/Images/logo-cropped.png";

// The URL is the client's credential: keep it out of search engines and Referer headers.
export const metadata: Metadata = { title: "Client profile", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function ClientLayout({ children }: LayoutProps<"/client/[token]">) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-canvas">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4">
            <Image src={logo} alt={site.name} height={36} style={{ width: "auto", height: 36 }} priority />
            <a href={telHref} className="text-sm font-semibold text-brand-700">Need help? {site.contact.phone}</a>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-10">{children}</main>
        <footer className="px-4 pb-8 text-center text-xs text-muted">Your details are used only for your visa file and are visible only to our authorised team.</footer>
      </div>
    </ToastProvider>
  );
}
