import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, sanitizeString } from "@/utils/validation";
import { initiatePayment, isValidPaymentMethod } from "@/lib/payment/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`payment-init:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const enquiryId = sanitizeString(body.enquiryId, 40);
    const paymentId = sanitizeString(body.paymentId, 40);
    const paymentPurpose = sanitizeString(body.paymentPurpose, 40);
    const paymentMethod = sanitizeString(body.paymentMethod, 40);

    if (!enquiryId) {
      return NextResponse.json(
        { error: "Enquiry reference ID is required." },
        { status: 400 }
      );
    }

    if (!isValidPaymentMethod(paymentMethod)) {
      return NextResponse.json(
        { error: "Please select a valid payment method." },
        { status: 400 }
      );
    }

    const result = await initiatePayment({
      enquiryId,
      paymentId: paymentId || undefined,
      amount: body.amount,
      paymentPurpose,
      paymentMethod,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to initiate payment.";
    const status = message.includes("not found")
      ? 404
      : message.includes("amount") ||
        message.includes("already been verified") ||
        message.includes("disabled")
      ? 400
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
