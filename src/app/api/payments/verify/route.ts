import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, sanitizeString } from "@/utils/validation";
import { handlePaymentSuccess } from "@/lib/payment/service";
import { isRazorpayConfigured } from "@/lib/payment/config";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`payment-verify:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        verified: false,
        error: `Too many verification requests. Please wait ${rate.retryAfterSec} seconds.`,
      },
      { status: 429 }
    );
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        verified: false,
        error:
          "Payment verification is unavailable until Razorpay Test API credentials are configured.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const paymentId = sanitizeString(body.paymentId, 40);
    const razorpayOrderId = sanitizeString(body.razorpay_order_id, 120);
    const razorpayPaymentId = sanitizeString(body.razorpay_payment_id, 120);
    const razorpaySignature = sanitizeString(body.razorpay_signature, 200);

    if (
      !paymentId ||
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature
    ) {
      return NextResponse.json(
        { verified: false, error: "Incomplete payment verification payload." },
        { status: 400 }
      );
    }

    const result = await handlePaymentSuccess({
      paymentId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!result.verified) {
      return NextResponse.json(
        { verified: false, error: result.error || "Verification failed." },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { verified: false, error: "Failed to verify payment." },
      { status: 500 }
    );
  }
}
