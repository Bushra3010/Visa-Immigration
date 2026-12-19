import { NextResponse, type NextRequest } from "next/server";
import { recordLinkPayment } from "@/lib/crm/payment-links";
import { verifyRazorpaySignature } from "@/lib/payments/payment-links";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Razorpay webhook (Dashboard → Webhooks → <site>/api/payments/razorpay/webhook,
 * secret = RAZORPAY_WEBHOOK_SECRET, events: payment_link.paid,
 * payment_link.expired, payment_link.cancelled).
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!(await verifyRazorpaySignature(raw, request.headers.get("x-razorpay-signature"), process.env.RAZORPAY_WEBHOOK_SECRET))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  type Event = {
    event?: string;
    payload?: { payment_link?: { entity?: { id?: string } }; payment?: { entity?: { id?: string; method?: string; status?: string } } };
  };
  let body: Event;
  try { body = JSON.parse(raw) as Event; } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }
  const plinkId = body.payload?.payment_link?.entity?.id;
  if (!plinkId) return NextResponse.json({ ok: true, ignored: true });

  const db = createAdminClient();
  const { data: link } = await db.from("crm_payment_links").select("id, status").eq("gateway", "razorpay").eq("gateway_ref", plinkId).maybeSingle();
  if (!link) return NextResponse.json({ ok: true, ignored: "unknown link" });

  if (body.event === "payment_link.paid") {
    const payment = body.payload?.payment?.entity;
    if (!payment?.id) return NextResponse.json({ error: "Missing payment" }, { status: 400 });
    const res = await recordLinkPayment(link.id, { transactionRef: payment.id, method: payment.method ?? null });
    // 500 makes Razorpay retry if recording failed for a transient reason.
    if (!res.ok && res.reason === "insert_failed") return NextResponse.json({ error: "Not recorded" }, { status: 500 });
  } else if (body.event === "payment_link.expired" || body.event === "payment_link.cancelled") {
    await db.from("crm_payment_links").update({ status: body.event.endsWith("expired") ? "expired" : "cancelled" }).eq("id", link.id).eq("status", "active");
  }
  return NextResponse.json({ ok: true });
}
