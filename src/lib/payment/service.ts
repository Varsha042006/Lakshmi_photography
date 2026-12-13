import crypto from "crypto";
import { db } from "@/db";
import { enquiries, payments } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { syncDocumentToFirestore } from "@/lib/firestore";
import {
  PAYMENT_METHOD_OPTIONS,
  STUDIO_PAYMENT_CONFIG,
  isPaymentsEnabled,
  isRazorpayConfigured,
  validateCustomerPaymentAmount,
} from "./config";
import { verifyPaymentTransaction } from "./verify";
import { buildVerifiedPaymentReceipt } from "./receipt";
import type {
  PaymentMethodId,
  PaymentPurpose,
  PaymentRecord,
  PaymentStatus,
  VerifiedPaymentReceipt,
} from "@/types/payment";

const ALLOWED_PURPOSES: PaymentPurpose[] = [
  "Agreed Studio Payment",
  "Agreed Advance",
  "Agreed Balance / Full Payment",
];

function normalizePurpose(raw?: string): PaymentPurpose {
  if (raw && ALLOWED_PURPOSES.includes(raw as PaymentPurpose)) {
    return raw as PaymentPurpose;
  }
  return STUDIO_PAYMENT_CONFIG.defaultPurpose;
}

function generatePaymentId(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `PAY-${year}-${suffix}`;
}

function serializePayment(row: typeof payments.$inferSelect): PaymentRecord {
  return {
    id: row.id,
    paymentId: row.paymentId,
    enquiryId: row.enquiryId,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    amount: row.amount,
    currency: row.currency,
    paymentPurpose: row.paymentPurpose as PaymentPurpose,
    paymentMethod: row.paymentMethod,
    paymentStatus: row.paymentStatus as PaymentStatus,
    gateway: row.gateway,
    gatewayOrderId: row.gatewayOrderId,
    gatewayPaymentId: row.gatewayPaymentId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    verifiedAt: row.verifiedAt ? row.verifiedAt.toISOString() : null,
  };
}

async function syncPaymentToFirestore(record: PaymentRecord): Promise<void> {
  await syncDocumentToFirestore("payments", record.paymentId, {
    paymentId: record.paymentId,
    enquiryId: record.enquiryId,
    customerName: record.customerName,
    customerPhone: record.customerPhone,
    amount: record.amount,
    currency: record.currency,
    paymentPurpose: record.paymentPurpose,
    paymentMethod: record.paymentMethod,
    paymentStatus: record.paymentStatus,
    gateway: record.gateway,
    gatewayOrderId: record.gatewayOrderId,
    gatewayPaymentId: record.gatewayPaymentId,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    verifiedAt: record.verifiedAt,
  });
}

async function syncEnquiryPaymentStatus(
  enquiryId: string,
  paymentStatus: PaymentStatus
): Promise<void> {
  await db
    .update(enquiries)
    .set({ paymentStatus, updatedAt: new Date() })
    .where(eq(enquiries.enquiryId, enquiryId));

  await syncDocumentToFirestore("enquiries", enquiryId, {
    paymentStatus,
  });
}

export function isValidPaymentMethod(method: string): method is PaymentMethodId {
  return PAYMENT_METHOD_OPTIONS.some((m) => m.id === method);
}

/**
 * Creates a server-side payment order record linked to an existing enquiry.
 * Validates the customer-entered INR amount strictly on the server against
 * configured transaction limits before saving or creating a gateway order.
 */
export async function createPaymentOrder(params: {
  enquiryId: string;
  amount: unknown;
  paymentPurpose?: string;
  paymentMethod?: string;
}): Promise<{
  payment: PaymentRecord;
  gatewayAvailable: boolean;
  message: string;
  razorpayKeyId?: string;
}> {
  if (!isPaymentsEnabled()) {
    throw new Error("Online payment requests are currently disabled.");
  }

  const amountValidation = validateCustomerPaymentAmount(params.amount);
  if (!amountValidation.valid) {
    throw new Error(amountValidation.error);
  }

  const [enquiry] = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.enquiryId, params.enquiryId))
    .limit(1);

  if (!enquiry) {
    throw new Error("Enquiry record not found.");
  }

  const safeMethod =
    params.paymentMethod && isValidPaymentMethod(params.paymentMethod)
      ? params.paymentMethod
      : "";
  const purpose = normalizePurpose(params.paymentPurpose);

  const gatewayAvailable = isRazorpayConfigured();
  const paymentId = generatePaymentId();
  const initialStatus: PaymentStatus = gatewayAvailable
    ? "Payment Initiated"
    : "Not Paid";

  // Note: When Razorpay credentials are added, create the order via Razorpay Orders API
  // using `amount: amountValidation.amount * 100` (paise) on the server and save the returned order.id.
  const [created] = await db
    .insert(payments)
    .values({
      paymentId,
      enquiryId: enquiry.enquiryId,
      customerName: enquiry.customerName,
      customerPhone: enquiry.phone,
      amount: amountValidation.amount,
      currency: STUDIO_PAYMENT_CONFIG.currency,
      paymentPurpose: purpose,
      paymentMethod: safeMethod,
      paymentStatus: initialStatus,
      gateway: STUDIO_PAYMENT_CONFIG.gateway,
      gatewayOrderId: "",
      gatewayPaymentId: "",
      verifiedAt: null,
    })
    .returning();

  const record = serializePayment(created);
  await syncPaymentToFirestore(record);
  await syncEnquiryPaymentStatus(enquiry.enquiryId, initialStatus);

  return {
    payment: record,
    gatewayAvailable,
    message: gatewayAvailable
      ? "Payment order created. Ready to launch checkout."
      : STUDIO_PAYMENT_CONFIG.unavailableMessage,
    ...(gatewayAvailable
      ? { razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID }
      : {}),
  };
}

/**
 * Initiates or retries payment for an enquiry using a server-validated INR amount.
 * Never marks a payment as Paid when Razorpay credentials are not active.
 */
export async function initiatePayment(params: {
  enquiryId: string;
  paymentId?: string;
  amount: unknown;
  paymentPurpose?: string;
  paymentMethod: PaymentMethodId;
}): Promise<{
  payment: PaymentRecord;
  gatewayAvailable: boolean;
  message: string;
  razorpayKeyId?: string;
}> {
  if (!isPaymentsEnabled()) {
    throw new Error("Online payment requests are currently disabled.");
  }

  const amountValidation = validateCustomerPaymentAmount(params.amount);
  if (!amountValidation.valid) {
    throw new Error(amountValidation.error);
  }

  const purpose = normalizePurpose(params.paymentPurpose);
  const gatewayAvailable = isRazorpayConfigured();

  if (params.paymentId) {
    const [existing] = await db
      .select()
      .from(payments)
      .where(eq(payments.paymentId, params.paymentId))
      .limit(1);

    if (existing && existing.enquiryId === params.enquiryId) {
      if (
        existing.paymentStatus === "Paid" ||
        existing.paymentStatus === "Partially Paid" ||
        existing.verifiedAt
      ) {
        throw new Error("This payment has already been verified.");
      }

      const nextStatus: PaymentStatus = gatewayAvailable
        ? "Payment Initiated"
        : "Not Paid";

      const [updated] = await db
        .update(payments)
        .set({
          paymentPurpose: purpose,
          paymentMethod: params.paymentMethod,
          amount: amountValidation.amount,
          paymentStatus: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(payments.id, existing.id))
        .returning();

      const record = serializePayment(updated);
      await syncPaymentToFirestore(record);
      await syncEnquiryPaymentStatus(existing.enquiryId, nextStatus);

      return {
        payment: record,
        gatewayAvailable,
        message: gatewayAvailable
          ? "Payment initiated. Please complete authorization."
          : STUDIO_PAYMENT_CONFIG.unavailableMessage,
        ...(gatewayAvailable
          ? { razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID }
          : {}),
      };
    }
  }

  return createPaymentOrder({
    enquiryId: params.enquiryId,
    amount: amountValidation.amount,
    paymentPurpose: purpose,
    paymentMethod: params.paymentMethod,
  });
}

/**
 * Handles post-checkout verification and marks a payment Paid/Partially Paid
 * ONLY after server-side Razorpay signature + amount verification succeeds.
 */
export async function handlePaymentSuccess(params: {
  paymentId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  gatewayPaidAmountPaise?: number;
  gatewayCurrency?: string;
}): Promise<{
  verified: boolean;
  payment?: PaymentRecord;
  receipt?: VerifiedPaymentReceipt | null;
  error?: string;
}> {
  const [existing] = await db
    .select()
    .from(payments)
    .where(eq(payments.paymentId, params.paymentId))
    .limit(1);

  if (!existing) {
    return { verified: false, error: "Payment record not found." };
  }

  if (
    existing.paymentStatus === "Paid" ||
    existing.paymentStatus === "Partially Paid" ||
    existing.verifiedAt
  ) {
    return { verified: false, error: "Payment is already verified." };
  }

  if (
    existing.gatewayOrderId &&
    existing.gatewayOrderId !== params.razorpayOrderId
  ) {
    return { verified: false, error: "Gateway order reference mismatch." };
  }

  const verification = await verifyPaymentTransaction({
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    razorpaySignature: params.razorpaySignature,
    expectedAmountInr: existing.amount,
    gatewayPaidAmountPaise: params.gatewayPaidAmountPaise,
    gatewayCurrency: params.gatewayCurrency,
  });

  if (!verification.verified) {
    return {
      verified: false,
      error: verification.reason || "Payment verification failed.",
    };
  }

  const nextStatus: PaymentStatus =
    existing.paymentPurpose === "Agreed Advance" ? "Partially Paid" : "Paid";

  const [updated] = await db
    .update(payments)
    .set({
      paymentStatus: nextStatus,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      verifiedAt: new Date(verification.verifiedAt || Date.now()),
      updatedAt: new Date(),
    })
    .where(eq(payments.id, existing.id))
    .returning();

  const record = serializePayment(updated);
  await syncPaymentToFirestore(record);
  await syncEnquiryPaymentStatus(existing.enquiryId, nextStatus);

  const [enquiry] = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.enquiryId, existing.enquiryId))
    .limit(1);

  const receipt = enquiry
    ? buildVerifiedPaymentReceipt({
        payment: record,
        eventType: enquiry.eventType,
        eventDate: enquiry.eventDate,
      })
    : null;

  return { verified: true, payment: record, receipt };
}

export async function handlePaymentFailure(
  paymentId: string
): Promise<PaymentRecord | null> {
  return updateUnverifiedStatus(paymentId, "Failed");
}

export async function handlePaymentCancellation(
  paymentId: string
): Promise<PaymentRecord | null> {
  return updateUnverifiedStatus(paymentId, "Cancelled");
}

export async function retryPayment(params: {
  enquiryId: string;
  paymentId?: string;
  amount: unknown;
  paymentPurpose?: string;
  paymentMethod: PaymentMethodId;
}) {
  return initiatePayment(params);
}

async function updateUnverifiedStatus(
  paymentId: string,
  nextStatus: "Failed" | "Cancelled"
): Promise<PaymentRecord | null> {
  const [existing] = await db
    .select()
    .from(payments)
    .where(eq(payments.paymentId, paymentId))
    .limit(1);

  if (!existing) return null;

  if (
    existing.paymentStatus === "Paid" ||
    existing.paymentStatus === "Partially Paid" ||
    existing.verifiedAt
  ) {
    throw new Error("Verified payment records cannot be modified.");
  }

  const [updated] = await db
    .update(payments)
    .set({ paymentStatus: nextStatus, updatedAt: new Date() })
    .where(eq(payments.id, existing.id))
    .returning();

  const record = serializePayment(updated);
  await syncPaymentToFirestore(record);
  await syncEnquiryPaymentStatus(existing.enquiryId, nextStatus);
  return record;
}

export async function getVerifiedReceiptForPayment(params: {
  paymentId: string;
  enquiryId: string;
}): Promise<VerifiedPaymentReceipt | null> {
  const [paymentRow] = await db
    .select()
    .from(payments)
    .where(eq(payments.paymentId, params.paymentId))
    .limit(1);

  if (!paymentRow || paymentRow.enquiryId !== params.enquiryId) {
    return null;
  }

  const [enquiryRow] = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.enquiryId, params.enquiryId))
    .limit(1);

  if (!enquiryRow) return null;

  return buildVerifiedPaymentReceipt({
    payment: serializePayment(paymentRow),
    eventType: enquiryRow.eventType,
    eventDate: enquiryRow.eventDate,
  });
}

export async function getEnquiryPayments(
  enquiryId: string
): Promise<PaymentRecord[]> {
  const rows = await db
    .select()
    .from(payments)
    .where(eq(payments.enquiryId, enquiryId))
    .orderBy(desc(payments.createdAt));
  return rows.map(serializePayment);
}
