import { NextRequest, NextResponse } from "next/server";
import { processRazorpayWebhook } from "@/lib/payment/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Must read the exact raw request body string BEFORE any JSON parsing
    // so Razorpay's HMAC-SHA256 webhook signature matches byte-for-byte.
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";
    const eventId = request.headers.get("x-razorpay-event-id") || undefined;

    if (!rawBody || !signature) {
      return NextResponse.json(
        { ok: false, error: "Missing webhook payload or signature header." },
        { status: 400 }
      );
    }

    const result = await processRazorpayWebhook({
      rawBody,
      signature,
      eventId,
    });

    return NextResponse.json(
      {
        ok: result.ok,
        duplicate: Boolean(result.duplicate),
        event: result.handledEvent,
        message: result.message,
      },
      { status: result.statusCode }
    );
  } catch (error) {
    console.error("POST /api/payments/webhook error:", error);
    return NextResponse.json(
      { ok: false, error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
