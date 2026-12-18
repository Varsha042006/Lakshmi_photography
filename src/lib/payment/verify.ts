import crypto from "crypto";
import { isRazorpayConfigured } from "./config";
import {
  captureRazorpayTestPayment,
  fetchRazorpayTestPayment,
} from "./razorpay";

export interface RazorpayVerificationInput {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  /** Expected server-side payment amount in INR */
  expectedAmountInr: number;
}

export interface PaymentVerificationResult {
  verified: boolean;
  reason?: string;
  verifiedAt?: string;
  gatewayMethod?: string;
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
 * Verifies a Razorpay webhook raw payload signature against `RAZORPAY_WEBHOOK_SECRET`.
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
 * Full server-side Razorpay verification gate:
 * 1. Ensures Razorpay Test Mode credentials are configured,
 * 2. Validates the HMAC-SHA256 signature (`order_id|payment_id`),
 * 3. Fetches the payment directly from Razorpay's API to verify `order_id`,
 *    `INR` currency, exact expected amount (`expectedAmountInr * 100` paise),
 *    and that the payment status is `captured` (auto-capturing an `authorized`
 *    payment first if needed).
 */
export async function verifyPaymentTransaction(
  input: RazorpayVerificationInput
): Promise<PaymentVerificationResult> {
  if (!isRazorpayConfigured()) {
    return {
      verified: false,
      reason:
        "Payment verification is unavailable until Razorpay Test API credentials are configured.",
    };
  }

  const signatureValid = verifyRazorpaySignature(input);
  if (!signatureValid) {
    return {
      verified: false,
      reason: "Invalid Razorpay payment signature.",
    };
  }

  try {
    let gatewayPayment = await fetchRazorpayTestPayment(input.razorpayPaymentId);

    if (
      gatewayPayment.order_id &&
      gatewayPayment.order_id !== input.razorpayOrderId
    ) {
      return {
        verified: false,
        reason: "Razorpay order ID mismatch during server verification.",
      };
    }

    const expectedPaise = Math.round(input.expectedAmountInr * 100);
    if (gatewayPayment.amount !== expectedPaise) {
      return {
        verified: false,
        reason: "Paid amount mismatch detected during server verification.",
      };
    }

    if (gatewayPayment.currency.toUpperCase() !== "INR") {
      return {
        verified: false,
        reason: "Invalid payment currency detected during server verification.",
      };
    }

    if (gatewayPayment.status === "authorized" && !gatewayPayment.captured) {
      gatewayPayment = await captureRazorpayTestPayment(
        input.razorpayPaymentId,
        input.expectedAmountInr
      );
    }

    if (gatewayPayment.status !== "captured" || !gatewayPayment.captured) {
      return {
        verified: false,
        reason:
          gatewayPayment.error_description ||
          `Payment is not captured on Razorpay (status: "${gatewayPayment.status}").`,
      };
    }

    return {
      verified: true,
      verifiedAt: new Date().toISOString(),
      gatewayMethod: gatewayPayment.method,
    };
  } catch (err) {
    return {
      verified: false,
      reason:
        err instanceof Error
          ? err.message
          : "Unable to confirm payment status with Razorpay.",
    };
  }
}
