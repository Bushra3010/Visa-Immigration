"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, List, MessageCircle, Phone, X } from "lucide-react";
import { site, telHref, whatsappHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AccountActions } from "./account-actions";
import type { NavGroup } from "./nav-config";

const isActive = (pathname: string, href?: string) => !!href && (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

export function MainNav({ groups, mobileTop = 72 }: { groups: NavGroup[]; mobileTop?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Close menus on navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      setMobileOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const item = "whitespace-nowrap rounded-md px-2.5 py-2 text-[14.5px] font-semibold text-ink hover:text-brand-600 2xl:px-3 2xl:text-[15px]";

  return (
    <>
      <nav ref={navRef} aria-label="Primary" className="hidden xl:block">
        <ul className="flex items-center gap-0.5 2xl:gap-2">
          {groups.map((g) =>
            g.items ? (
              <li key={g.label} className="relative">
                <button
                  type="button"
                  aria-expanded={open === g.label}
                  aria-controls={`menu-${g.label}`}
                  onClick={() => setOpen(open === g.label ? null : g.label)}
                  className={cn("flex items-center gap-1", item, g.items.some((i) => isActive(pathname, i.href)) && "text-brand-600")}
                >
                  {g.label}
                  <ChevronDown className={cn("size-4 transition-transform", open === g.label && "rotate-180")} />
                </button>
                {open === g.label && (
                  <ul id={`menu-${g.label}`} className="absolute left-0 top-full mt-1 max-h-[70vh] w-64 overflow-y-auto rounded-xl border border-line bg-white p-2 shadow-lg">
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <Link href={i.href} aria-current={pathname === i.href ? "page" : undefined} className="block rounded-md px-3 py-2 text-sm text-ink-soft hover:bg-brand-50 hover:text-brand-700">
                          {i.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ) : (
              <li key={g.label} className={g.highlight ? "ml-1.5" : undefined}>
                <Link
                  href={g.href!}
                  aria-current={isActive(pathname, g.href) ? "page" : undefined}
                  className={
                    g.highlight
                      ? "inline-flex whitespace-nowrap rounded-lg bg-brand-600 px-4 py-2.5 text-[14.5px] font-semibold text-white shadow-sm hover:bg-brand-700"
                      : cn(item, isActive(pathname, g.href) && "text-brand-600")
                  }
                >
                  {g.label}
                </Link>
              </li>
            ),
          )}
        </ul>
      </nav>

      <div className="ml-auto flex items-center gap-2 xl:hidden">
        <Link href="/eligibility" className="hidden rounded-lg bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white sm:inline-flex">
          Check My Eligibility
        </Link>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full bg-brand-50 text-brand-700"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="size-6" strokeWidth={1.8} /> : <List className="size-6" strokeWidth={1.8} />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 z-50 overflow-y-auto border-t border-line bg-white px-4 pb-28 xl:hidden" style={{ top: mobileTop }}>
          <nav aria-label="Mobile">
            {groups.filter((g) => !g.highlight).map((g) => (
              <div key={g.label} className="border-b border-line py-3">
                {g.items ? (
                  <details>
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-[15px] font-semibold text-ink">
                      {g.label} <ChevronDown className="size-4" />
                    </summary>
                    <ul className="mt-1 grid grid-cols-2 gap-x-3">
                      {g.items.map((i) => (
                        <li key={i.href}>
                          <Link href={i.href} className="flex min-h-11 items-center text-sm text-ink-soft">{i.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <Link href={g.href!} aria-current={isActive(pathname, g.href) ? "page" : undefined} className="flex min-h-11 items-center text-[15px] font-semibold text-ink">
                    {g.label}
                  </Link>
                )}
              </div>
            ))}
          </nav>
          <div className="mt-5 grid gap-3">
            <Link href="/eligibility" className="rounded-lg bg-brand-600 py-3.5 text-center font-semibold text-white">Check My Eligibility</Link>
            <Link href="/consultation" className="rounded-lg bg-gold-400 py-3.5 text-center font-semibold text-ink">Book a Consultation</Link>
            <AccountActions className="justify-center py-3" />
            <div className="grid grid-cols-2 gap-3">
              <a href={telHref} data-track-location="mobile_menu" className="flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold text-ink ring-1 ring-line">
                <Phone className="size-4" /> Call
              </a>
              <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" data-track-location="mobile_menu" className="flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold text-ink ring-1 ring-line">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </div>
            <p className="text-center text-xs text-muted">{site.contact.hours}</p>
          </div>
        </div>
      )}
    </>
  );
}
