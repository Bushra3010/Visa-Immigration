"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Hidden source-attribution fields for every public form: the page the form
 * was submitted from and any campaign parameters the visitor arrived with.
 */
export function Attribution() {
  const [page, setPage] = useState("");
  const [utm, setUtm] = useState("{}");
  useEffect(() => {
    const KEY = "nv_utm";
    const params = new URLSearchParams(window.location.search);
    const fresh = Object.fromEntries([...params].filter(([k]) => /^utm_[a-z]+$|^gclid$|^fbclid$/.test(k)));
    let stored: Record<string, string> = {};
    try {
      if (Object.keys(fresh).length) sessionStorage.setItem(KEY, JSON.stringify(fresh));
      stored = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    } catch {
      stored = fresh;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only values, read once after mount
    setPage(window.location.pathname + window.location.search);
    setUtm(JSON.stringify(stored));
  }, []);
  return (
    <>
      <input type="hidden" name="source_page" value={page} />
      <input type="hidden" name="utm" value={utm} />
    </>
  );
}

/** Consent text shown above every submit button (Change Brief §4, §10). */
export function PrivacyNotice({ purpose }: { purpose: string }) {
  return (
    <p className="text-xs leading-relaxed text-ink-soft">
      We use these details only to {purpose} and to contact you about our services. They are stored securely in our client
      management system and are never sold. Please don&apos;t send passport or bank documents through this form. See our{" "}
      <Link href="/privacy" className="font-medium text-brand-700 underline underline-offset-2">Privacy Policy</Link>.
    </p>
  );
}
