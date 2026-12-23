import Razorpay from "razorpay";

/**
 * Server-only Razorpay integration powered by the official Razorpay Node.js SDK.
 * Never import this module in any client component; `RAZORPAY_KEY_SECRET`
 * remains strictly on the server.
 */

export interface RazorpayOrderSummary {
  id: string;
  amount: number;
  currency: string;
  receipt: string | null;
  status: string;
}

export interface RazorpayPaymentSummary {
  id: string;
  amount: number;
  currency: string;
  status: string;
  order_id: string | null;
  method: string;
  captured: boolean;
  error_code: string | null;
  error_description: string | null;
}

function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";

  if (!keyId || !keySecret) {
    throw new Error("Razorpay API credentials are not configured on this server.");
  }

  if (!keyId.startsWith("rzp_live_") && !keyId.startsWith("rzp_test_")) {
    throw new Error("Invalid RAZORPAY_KEY_ID format.");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

function extractRazorpayErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object") {
    const candidate = err as {
      error?: { description?: string; reason?: string };
      message?: string;
    };
    if (candidate.error?.description) return candidate.error.description;
    if (candidate.error?.reason) return candidate.error.reason;
    if (candidate.message) return candidate.message;
  }
  return fallback;
}

/**
 * Creates a server-side Razorpay Order (`client.orders.create`) in INR paise.
 */
export async function createRazorpayOrder(params: {
  amountInr: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrderSummary> {
  const expectedPaise = Math.round(params.amountInr * 100);
  const client = getRazorpayClient();

  try {
    const order = await client.orders.create({
      amount: expectedPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    });

    const amountPaise = Number(order.amount);
    if (!order?.id || amountPaise !== expectedPaise || order.currency !== "INR") {
      throw new Error("Razorpay order response amount/currency mismatch.");
    }

    return {
      id: order.id,
      amount: amountPaise,
      currency: order.currency,
      receipt: order.receipt ?? null,
      status: order.status,
    };
  } catch (err) {
    throw new Error(
      extractRazorpayErrorMessage(err, "Unable to create Razorpay order.")
    );
  }
}

/**
 * Fetches an individual Razorpay Payment entity (`client.payments.fetch`)
 * to verify status and captured amount directly against Razorpay's API.
 */
export async function fetchRazorpayPayment(
  razorpayPaymentId: string
): Promise<RazorpayPaymentSummary> {
  const client = getRazorpayClient();

  try {
    const payment = await client.payments.fetch(razorpayPaymentId);
    return {
      id: payment.id,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      order_id: payment.order_id ?? null,
      method: payment.method,
      captured: Boolean(payment.captured),
      error_code: payment.error_code ?? null,
      error_description: payment.error_description ?? null,
    };
  } catch (err) {
    throw new Error(
      extractRazorpayErrorMessage(
        err,
        "Unable to fetch payment details from Razorpay."
      )
    );
  }
}

/**
 * Captures an authorized Razorpay payment (`client.payments.capture`)
 * when auto-capture was deferred, strictly matching server INR amount.
 */
export async function captureRazorpayPayment(
  razorpayPaymentId: string,
  amountInr: number
): Promise<RazorpayPaymentSummary> {
  const expectedPaise = Math.round(amountInr * 100);
  const client = getRazorpayClient();

  try {
    const payment = await client.payments.capture(
      razorpayPaymentId,
      expectedPaise,
      "INR"
    );
    return {
      id: payment.id,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      order_id: payment.order_id ?? null,
      method: payment.method,
      captured: Boolean(payment.captured),
      error_code: payment.error_code ?? null,
      error_description: payment.error_description ?? null,
    };
  } catch (err) {
    throw new Error(
      extractRazorpayErrorMessage(
        err,
        "Unable to capture authorized payment with Razorpay."
      )
    );
  }
}
