import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "@/lib/env";
import { CMS_TAG } from "./store";

export type Testimonial = { id: string; authorName: string; quote: string; countrySlug: string | null; visaType: string | null; rating: number | null };

/**
 * Genuine client testimonials only (Change Brief §6): a row is shown when it is
 * published AND the client's permission has been recorded (consent_obtained).
 * Returns [] when none qualify, and the homepage then omits the section —
 * there is no placeholder or sample testimonial anywhere on the site.
 */
const load = unstable_cache(
  async (): Promise<Testimonial[]> => {
    const db = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db
      .from("testimonials")
      .select("id, author_name, quote, country_slug, visa_type, rating")
      .eq("is_published", true)
      .eq("consent_obtained", true)
      .order("created_at", { ascending: false })
      .limit(6);
    if (error) throw new Error(error.message);
    return (data ?? []).map((t) => ({ id: t.id, authorName: t.author_name, quote: t.quote, countrySlug: t.country_slug, visaType: t.visa_type, rating: t.rating }));
  },
  ["testimonials"],
  { tags: [CMS_TAG], revalidate: 3600 },
);

export async function getTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    return await load();
  } catch (error) {
    console.error("Testimonials unavailable", error);
    return [];
  }
}
