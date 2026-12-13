import crypto from "crypto";
import { isRazorpayConfigured } from "./config";

export interface RazorpayVerificationInput {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  /** Expected server-side payment amount in INR */
  expectedAmountInr: number;
  /** Actual gateway payment amount in paise fetched from Razorpay server API */
  gatewayPaidAmountPaise?: number;
  /** Actual gateway currency fetched from Razorpay server API */
  gatewayCurrency?: string;
}

export interface PaymentVerificationResult {
  verified: boolean;
  reason?: string;
  verifiedAt?: string;
}

/**
 * Verifies a Razorpay checkout signature (`razorpay_order_id|razorpay_payment_id`)
 * using HMAC-SHA256 and timing-safe comparison.
 */
export function verifyRazorpaySignature(
  input: Pick<
    RazorpayVerificationInput,
    "razorpayOrderId" | "razorpayPaymentId" | "razorpaySignature"
  >
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) return false;
  if (
    !input.razorpayOrderId ||
    !input.razorpayPaymentId ||
    !input.razorpaySignature
  ) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(input.razorpaySignature.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verifies a Razorpay webhook payload signature against `RAZORPAY_WEBHOOK_SECRET`.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !rawBody || !signatureHeader) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Server-side verification gate. Refuses to mark any payment as Paid unless:
 * 1. Razorpay credentials are active,
 * 2. The cryptographic HMAC-SHA256 signature is valid, and
 * 3. When verified via Razorpay Payments/Orders API, the paid amount matches
 *    the exact server-side INR record (`expectedAmountInr * 100` paise).
 */
export async function verifyPaymentTransaction(
  input: RazorpayVerificationInput
): Promise<PaymentVerificationResult> {
  if (!isRazorpayConfigured()) {
    return {
      verified: false,
      reason:
        "Payment verification is unavailable until Razorpay API credentials are configured.",
    };
  }

  const signatureValid = verifyRazorpaySignature(input);
  if (!signatureValid) {
    return {
      verified: false,
      reason: "Invalid payment signature.",
    };
  }

  const expectedPaise = Math.round(input.expectedAmountInr * 100);
  if (
    typeof input.gatewayPaidAmountPaise === "number" &&
    input.gatewayPaidAmountPaise !== expectedPaise
  ) {
    return {
      verified: false,
      reason: "Paid amount mismatch detected during server verification.",
    };
  }

  if (
    input.gatewayCurrency &&
    input.gatewayCurrency.toUpperCase() !== "INR"
  ) {
    return {
      verified: false,
      reason: "Invalid payment currency detected during server verification.",
    };
  }

  return {
    verified: true,
    verifiedAt: new Date().toISOString(),
  };
}
