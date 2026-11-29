/**
 * Google Analytics 4 events (Change Brief §9). Safe to call anywhere on the
 * client: does nothing until <Analytics /> has loaded gtag, which happens only
 * when NEXT_PUBLIC_GA_MEASUREMENT_ID is set.
 */
export type AnalyticsEvent =
  | "eligibility_start"
  | "eligibility_submit"
  | "enquiry_submit"
  | "consultation_booking"
  | "click_to_call"
  | "whatsapp_click";

type Gtag = (command: "event", name: string, params?: Record<string, unknown>) => void;

export function track(event: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", event, params);
  gtag?.("event", event, params);
}
