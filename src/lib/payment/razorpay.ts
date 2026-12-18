/**
 * Server-only Razorpay Test Mode API integration (`api.razorpay.com/v1`).
 * Never import this module in any client component; `RAZORPAY_KEY_SECRET`
 * must stay strictly on the server.
 */

interface RazorpayOrderResponse {
  id: string;
  entity: "order";
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string | null;
  status: string;
  created_at: number;
}

export interface RazorpayPaymentEntity {
  id: string;
  entity: "payment";
  amount: number;
  currency: string;
  status: string;
  order_id: string | null;
  method: string;
  captured: boolean;
  error_code: string | null;
  error_description: string | null;
}

function getRazorpayTestCredentials(): { keyId: string; keySecret: string } {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";

  if (!keyId || !keySecret) {
    throw new Error("Razorpay Test API credentials are not configured.");
  }

  if (!keyId.startsWith("rzp_test_")) {
    throw new Error(
      "Only Razorpay Test Mode (`rzp_test_*`) keys are allowed right now. Live payments are disabled."
    );
  }

  return { keyId, keySecret };
}

function getAuthHeader(): string {
  const { keyId, keySecret } = getRazorpayTestCredentials();
  const encoded = Buffer.from(`${keyId}:${keySecret}`, "utf8").toString("base64");
  return `Basic ${encoded}`;
}

/**
 * Creates a server-side Razorpay Order (`POST /v1/orders`) in INR paise.
 */
export async function createRazorpayTestOrder(params: {
  amountInr: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrderResponse> {
  const expectedPaise = Math.round(params.amountInr * 100);

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(),
    },
    body: JSON.stringify({
      amount: expectedPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    }),
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.id) {
    const reason =
      payload?.error?.description ||
      payload?.error?.reason ||
      "Unable to create Razorpay order.";
    throw new Error(reason);
  }

  const order = payload as RazorpayOrderResponse;
  if (order.amount !== expectedPaise || order.currency !== "INR") {
    throw new Error("Razorpay order response amount/currency mismatch.");
  }

  return order;
}

/**
 * Fetches an individual Razorpay Payment entity (`GET /v1/payments/:id`)
 * to verify status and captured amount directly against Razorpay's API.
 */
export async function fetchRazorpayTestPayment(
  razorpayPaymentId: string
): Promise<RazorpayPaymentEntity> {
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: getAuthHeader(),
      },
      cache: "no-store",
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.id) {
    const reason =
      payload?.error?.description ||
      "Unable to fetch payment details from Razorpay.";
    throw new Error(reason);
  }

  return payload as RazorpayPaymentEntity;
}

/**
 * Captures an authorized Razorpay payment (`POST /v1/payments/:id/capture`)
 * when dashboard auto-capture was deferred, strictly matching server INR amount.
 */
export async function captureRazorpayTestPayment(
  razorpayPaymentId: string,
  amountInr: number
): Promise<RazorpayPaymentEntity> {
  const expectedPaise = Math.round(amountInr * 100);
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}/capture`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: getAuthHeader(),
      },
      body: JSON.stringify({
        amount: expectedPaise,
        currency: "INR",
      }),
      cache: "no-store",
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.id) {
    const reason =
      payload?.error?.description ||
      "Unable to capture authorized payment with Razorpay.";
    throw new Error(reason);
  }

  return payload as RazorpayPaymentEntity;
}
