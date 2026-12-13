import { NextRequest, NextResponse } from "next/server";
import { sanitizeString } from "@/utils/validation";
import {
  handlePaymentCancellation,
  handlePaymentFailure,
} from "@/lib/payment/service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const paymentId = sanitizeString(body.paymentId, 40);
    const action = sanitizeString(body.action, 20);

    if (!paymentId) {
      return NextResponse.json(
        { error: "Payment ID is required." },
        { status: 400 }
      );
    }

    // Customers may only mark an unverified attempt as Cancelled or Failed;
    // Paid / Partially Paid strictly requires server-side signature verification.
    if (action !== "cancel" && action !== "fail") {
      return NextResponse.json(
        { error: "Unsupported payment status action." },
        { status: 400 }
      );
    }

    const updated =
      action === "cancel"
        ? await handlePaymentCancellation(paymentId)
        : await handlePaymentFailure(paymentId);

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
