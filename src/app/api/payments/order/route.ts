import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, sanitizeString } from "@/utils/validation";
import { createPaymentOrder } from "@/lib/payment/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`payment-order:${ip}`, 12, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many payment requests. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const enquiryId = sanitizeString(body.enquiryId, 40);
    const paymentPurpose = sanitizeString(body.paymentPurpose, 40);
    const paymentMethod = sanitizeString(body.paymentMethod, 40);

    if (!enquiryId) {
      return NextResponse.json(
        { error: "Enquiry reference ID is required." },
        { status: 400 }
      );
    }

    // Server validates amount type, whole-rupee integer format, and min/max INR bounds
    const result = await createPaymentOrder({
      enquiryId,
      amount: body.amount,
      paymentPurpose,
      paymentMethod,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create payment order.";
    const status = message.includes("not found")
      ? 404
      : message.includes("amount") ||
        message.includes("disabled") ||
        message.includes("verified")
      ? 400
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
