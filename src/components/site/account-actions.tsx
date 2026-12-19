"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

export type Me = { signedIn: false } | { signedIn: true; name: string | null; accountHref: string; unreadNotifications: number };

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: Me) => !cancelled && setMe(data))
      .catch(() => !cancelled && setMe({ signedIn: false }));
    return () => {
      cancelled = true;
    };
  }, []);
  return me;
}

/** "Client Login" (or "My account" once signed in) — the last item of the primary navigation. */
export function AccountActions({ className }: { className?: string }) {
  const me = useMe();
  const signedIn = me?.signedIn === true;
  return (
    <Link
      href={signedIn ? me.accountHref : "/login"}
      className={cn("inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50", className)}
    >
      <UserRound className="size-4" strokeWidth={2} />
      {signedIn ? "My account" : "Client Login"}
    </Link>
  );
}
