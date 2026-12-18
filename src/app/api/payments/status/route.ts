import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, sanitizeString } from "@/utils/validation";
import {
  handlePaymentCancellation,
  handlePaymentFailure,
} from "@/lib/payment/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`payment-status:${ip}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const paymentId = sanitizeString(body.paymentId, 40);
    const enquiryId = sanitizeString(body.enquiryId, 40);
    const action = sanitizeString(body.action, 20);

    if (!paymentId || !enquiryId) {
      return NextResponse.json(
        { error: "Payment ID and Enquiry ID are required." },
        { status: 400 }
      );
    }

    // Customers may only mark an unverified attempt as Cancelled or Failed;
    // Paid / Partially Paid strictly requires server-side verification.
    if (action !== "cancel" && action !== "fail") {
      return NextResponse.json(
        { error: "Unsupported payment status action." },
        { status: 400 }
      );
    }

    const updated =
      action === "cancel"
        ? await handlePaymentCancellation(paymentId, enquiryId)
        : await handlePaymentFailure(paymentId, enquiryId);

    if (!updated) {
      return NextResponse.json(
        { error: "Payment record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ payment: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update payment status.";
    return NextResponse.json(
      { error: message },
      { status: message.includes("Verified") ? 403 : 500 }
    );
  }
}
