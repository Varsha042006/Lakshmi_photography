import type {
  PaymentMethodOption,
  PaymentPurpose,
  PublicPaymentConfig,
} from "@/types/payment";

/**
 * Central Payment Configuration for Lakshmi Photography.
 *
 * Reads Razorpay credentials strictly from environment variables:
 * - `RAZORPAY_KEY_ID` (supports both Live `rzp_live_*` and Test `rzp_test_*`)
 * - `RAZORPAY_KEY_SECRET` (server-only, never exposed to client bundles)
 * - `RAZORPAY_WEBHOOK_SECRET` (optional until webhooks are configured)
 */
export const STUDIO_PAYMENT_CONFIG = {
  /** Currency locked to Indian Rupees */
  currency: "INR" as const,
  /** Master toggle for optional online payments */
  paymentsEnabled: true,
  /** Server-enforced transaction minimum (INR) */
  minAmountInr: 100,
  /** Server-enforced transaction maximum (INR) */
  maxAmountInr: 500000,
  /** Default purpose label stored with agreed studio payments */
  defaultPurpose: "Agreed Studio Payment" as PaymentPurpose,
  /** Payment gateway identifier */
  gateway: "razorpay" as const,
  /** Message displayed if Razorpay credentials are absent */
  unavailableMessage:
    "Online payment integration is coming soon. Please contact Lakshmi Photography for payment assistance.",
};

export const PAYMENT_METHOD_OPTIONS: PaymentMethodOption[] = [
  {
    id: "upi_gpay",
    group: "UPI",
    label: "Google Pay",
    subtitle: "Instant UPI transfer via GPay",
  },
  {
    id: "upi_phonepe",
    group: "UPI",
    label: "PhonePe",
    subtitle: "UPI ID or PhonePe app",
  },
  {
    id: "upi_paytm",
    group: "UPI",
    label: "Paytm",
    subtitle: "Paytm UPI & wallet",
  },
  {
    id: "upi_other",
    group: "UPI",
    label: "Other UPI Apps",
    subtitle: "BHIM, Amazon Pay & bank UPI",
  },
  {
    id: "card_credit",
    group: "Cards",
    label: "Credit Card",
    subtitle: "Visa, Mastercard, RuPay",
  },
  {
    id: "card_debit",
    group: "Cards",
    label: "Debit Card",
    subtitle: "All major Indian banks",
  },
  {
    id: "netbanking",
    group: "Other",
    label: "Net Banking",
    subtitle: "SBI, HDFC, ICICI, Axis & more",
  },
];

function parseLimitEnv(envValue: string | undefined, fallback: number): number {
  if (envValue !== undefined && envValue.trim() !== "") {
    const parsed = Number(envValue);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return fallback;
}

export function getPaymentLimits(): { minAmountInr: number; maxAmountInr: number } {
  const minAmountInr = parseLimitEnv(
    process.env.PAYMENT_MIN_AMOUNT,
    STUDIO_PAYMENT_CONFIG.minAmountInr
  );
  const maxAmountInr = Math.max(
    minAmountInr,
    parseLimitEnv(
      process.env.PAYMENT_MAX_AMOUNT,
      STUDIO_PAYMENT_CONFIG.maxAmountInr
    )
  );
  return { minAmountInr, maxAmountInr };
}

export function isPaymentsEnabled(): boolean {
  if (process.env.PAYMENT_ENABLED === "false") return false;
  if (process.env.PAYMENT_ENABLED === "true") return true;
  return STUDIO_PAYMENT_CONFIG.paymentsEnabled;
}

/**
 * Returns the public Razorpay Key ID (`rzp_live_*` or `rzp_test_*`)
 * from server environment variables for checkout initialization.
 * Never returns or exposes `RAZORPAY_KEY_SECRET`.
 */
export function getPublicRazorpayKeyId(): string {
  const serverKey = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const publicFallback = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || "";
  const candidate = serverKey || publicFallback;
  if (candidate.startsWith("rzp_live_") || candidate.startsWith("rzp_test_")) {
    return candidate;
  }
  return "";
}

export function getRazorpayMode(): "live" | "test" | "unconfigured" {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  if (!keyId || !secret) return "unconfigured";
  if (keyId.startsWith("rzp_live_")) return "live";
  if (keyId.startsWith("rzp_test_")) return "test";
  return "unconfigured";
}

/**
 * Confirms Razorpay credentials (`RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET`)
 * are properly configured on the server for Live or Test Mode.
 */
export function isRazorpayConfigured(): boolean {
  return getRazorpayMode() !== "unconfigured";
}

/**
 * Validates a customer-entered payment amount strictly on the server.
 * Rejects non-integer values, negative/zero figures, and out-of-range amounts.
 */
export function validateCustomerPaymentAmount(
  rawAmount: unknown
): { valid: true; amount: number } | { valid: false; error: string } {
  const { minAmountInr, maxAmountInr } = getPaymentLimits();

  if (
    rawAmount === null ||
    rawAmount === undefined ||
    rawAmount === "" ||
    typeof rawAmount === "boolean"
  ) {
    return {
      valid: false,
      error: "Please enter the payment amount agreed upon with Lakshmi Photography.",
    };
  }

  const numeric = typeof rawAmount === "number" ? rawAmount : Number(rawAmount);
  if (!Number.isFinite(numeric) || !Number.isInteger(numeric)) {
    return {
      valid: false,
      error: "Please enter a valid whole-rupee amount in INR (no paise decimals).",
    };
  }

  if (numeric < minAmountInr || numeric > maxAmountInr) {
    return {
      valid: false,
      error: `Payment amount must be between ${formatINR(minAmountInr)} and ${formatINR(maxAmountInr)}.`,
    };
  }

  return { valid: true, amount: numeric };
}

export function getPublicPaymentConfig(): PublicPaymentConfig {
  const { minAmountInr, maxAmountInr } = getPaymentLimits();
  const razorpayMode = getRazorpayMode();
  return {
    currency: STUDIO_PAYMENT_CONFIG.currency,
    paymentsEnabled: isPaymentsEnabled(),
    minAmountInr,
    maxAmountInr,
    gateway: STUDIO_PAYMENT_CONFIG.gateway,
    gatewayConfigured: razorpayMode !== "unconfigured",
    razorpayMode,
    unavailableMessage: STUDIO_PAYMENT_CONFIG.unavailableMessage,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
