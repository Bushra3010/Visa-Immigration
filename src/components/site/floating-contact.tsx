"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { whatsappHref } from "@/lib/site";

/** Pages where a floating button could sit over form controls. */
const FORM_PAGES = ["/eligibility", "/consultation", "/contact"];

/**
 * Desktop/tablet WhatsApp shortcut (Change Brief §8). Phones get WhatsApp in the
 * bottom tab bar instead, so nothing floats over content on small screens.
 */
export function FloatingContact() {
  const pathname = usePathname();
  if (FORM_PAGES.includes(pathname)) return null;
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      data-track-location="floating"
      className="fixed bottom-6 right-6 z-30 hidden items-center gap-2 rounded-full bg-brand-600 py-3 pl-4 pr-5 text-sm font-semibold text-white shadow-lg ring-4 ring-white/70 hover:bg-brand-700 md:flex"
    >
      <MessageCircle className="size-5" /> Chat on WhatsApp
    </a>
  );
}
