"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, ClipboardCheck, Compass, House, MessageCircle, type LucideIcon } from "lucide-react";
import { whatsappHref } from "@/lib/site";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean; primary?: boolean; external?: boolean };

const TABS: Tab[] = [
  { href: "/", label: "Home", icon: House, match: (p) => p === "/" },
  { href: "/countries", label: "Countries", icon: Compass, match: (p) => p.startsWith("/countries") || p.startsWith("/visa") },
  { href: "/eligibility", label: "Eligibility", icon: ClipboardCheck, match: (p) => p === "/eligibility", primary: true },
  { href: "/consultation", label: "Consult", icon: CalendarCheck, match: (p) => p === "/consultation" },
  { href: "whatsapp", label: "WhatsApp", icon: MessageCircle, match: () => false, external: true },
];

/** Bottom navigation for phones; keeps the main CTA (Check My Eligibility) one tap away on every page. */
export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <>
      <div aria-hidden className="h-[72px] md:hidden" />
      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,27,45,0.06)] md:hidden">
        <ul className="grid h-[72px] grid-cols-5">
          {TABS.map(({ href, label, icon: Icon, match, primary, external }) => {
            const active = match(pathname);
            const inner = primary ? (
              <>
                <span className="-mt-5 grid size-12 place-items-center rounded-full bg-brand-600 text-white shadow-lg ring-4 ring-white">
                  <Icon className="size-6" strokeWidth={1.8} />
                </span>
                <span className="font-semibold text-brand-700">{label}</span>
              </>
            ) : (
              <>
                <Icon className={cn("size-6", active && "text-brand-600")} strokeWidth={active ? 2 : 1.6} />
                {label}
              </>
            );
            const cls = cn("flex h-full flex-col items-center justify-center gap-1 text-[12px]", active ? "font-semibold text-brand-600" : "text-ink-soft");
            return (
              <li key={label}>
                {external ? (
                  <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" data-track-location="tab_bar" aria-label="Chat on WhatsApp" className={cls}>{inner}</a>
                ) : (
                  <Link href={href} aria-label={primary ? "Check My Eligibility" : undefined} aria-current={active ? "page" : undefined} className={cls}>{inner}</Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
