import crypto from "crypto";
import { db } from "@/db";
import { enquiries, paymentWebhookEvents, payments } from "@/db/schema";
import { and, desc, eq, isNull, notInArray } from "drizzle-orm";
import { syncDocumentToFirestore } from "@/lib/firestore";
import {
  PAYMENT_METHOD_OPTIONS,
  STUDIO_PAYMENT_CONFIG,
  getPublicRazorpayKeyId,
  isPaymentsEnabled,
  isRazorpayConfigured,
  validateCustomerPaymentAmount,
} from "./config";
import {
  createRazorpayTestOrder,
  fetchRazorpayTestPayment,
} from "./razorpay";
import {
  verifyPaymentTransaction,
  verifyRazorpayWebhookSignature,
} from "./verify";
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

/**
 * Persists a VERIFIED payment record into Firestore (`payments` collection).
 * Only called after cryptographic signature / Razorpay capture verification.
 */
async function syncVerifiedPaymentToFirestore(
  record: PaymentRecord
): Promise<void> {
  if (
    !record.verifiedAt ||
    (record.paymentStatus !== "Paid" && record.paymentStatus !== "Partially Paid")
  ) {
    return;
  }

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
 * Creates a server-side payment record AND a real Razorpay Test Mode Order
 * linked to an existing enquiry. Validates the INR amount strictly on the server.
 * Unverified records stay in PostgreSQL only; Firestore receives verified records only.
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

  let gatewayOrderId = "";
  if (gatewayAvailable) {
    const order = await createRazorpayTestOrder({
      amountInr: amountValidation.amount,
      receipt: paymentId,
      notes: {
        enquiryId: enquiry.enquiryId,
        paymentId,
        customerName: enquiry.customerName,
        paymentPurpose: purpose,
        preferredMethod: safeMethod || "standard",
      },
    });
    gatewayOrderId = order.id;
  }

  const initialStatus: PaymentStatus = gatewayAvailable
    ? "Payment Initiated"
    : "Not Paid";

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
      gatewayOrderId,
      gatewayPaymentId: "",
      verifiedAt: null,
    })
    .returning();

  const record = serializePayment(created);
  await syncEnquiryPaymentStatus(enquiry.enquiryId, initialStatus);

  return {
    payment: record,
    gatewayAvailable,
    message: gatewayAvailable
      ? "Razorpay Test Mode order initialized."
      : STUDIO_PAYMENT_CONFIG.unavailableMessage,
    ...(gatewayAvailable ? { razorpayKeyId: getPublicRazorpayKeyId() } : {}),
  };
}

/**
 * Initiates or retries payment for an enquiry using a server-validated INR amount
 * and generates a fresh Razorpay Test Mode order ID.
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

      let gatewayOrderId = "";
      if (gatewayAvailable) {
        const order = await createRazorpayTestOrder({
          amountInr: amountValidation.amount,
          receipt: existing.paymentId,
          notes: {
            enquiryId: existing.enquiryId,
            paymentId: existing.paymentId,
            customerName: existing.customerName,
            paymentPurpose: purpose,
            preferredMethod: params.paymentMethod,
          },
        });
        gatewayOrderId = order.id;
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
          gatewayOrderId,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(payments.id, existing.id),
            isNull(payments.verifiedAt),
            notInArray(payments.paymentStatus, ["Paid", "Partially Paid"])
          )
        )
        .returning();

      if (!updated) {
        throw new Error("This payment has already been verified.");
      }

      const record = serializePayment(updated);
      await syncEnquiryPaymentStatus(existing.enquiryId, nextStatus);

      return {
        payment: record,
        gatewayAvailable,
        message: gatewayAvailable
          ? "Razorpay Test Mode order initialized."
          : STUDIO_PAYMENT_CONFIG.unavailableMessage,
        ...(gatewayAvailable ? { razorpayKeyId: getPublicRazorpayKeyId() } : {}),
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

async function markPaymentVerified(params: {
  existing: typeof payments.$inferSelect;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  verifiedAtIso: string;
  gatewayMethod?: string;
}): Promise<{
  record: PaymentRecord;
  receipt: VerifiedPaymentReceipt | null;
  alreadyVerified: boolean;
}> {
  const { existing } = params;

  const nextStatus: PaymentStatus =
    existing.paymentPurpose === "Agreed Advance" ? "Partially Paid" : "Paid";

  const verifiedMethod = params.gatewayMethod
    ? params.gatewayMethod.toUpperCase()
    : existing.paymentMethod;

  const [updated] = await db
    .update(payments)
    .set({
      paymentStatus: nextStatus,
      paymentMethod: verifiedMethod,
      gatewayOrderId: params.razorpayOrderId,
      gatewayPaymentId: params.razorpayPaymentId,
      verifiedAt: new Date(params.verifiedAtIso),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(payments.id, existing.id),
        isNull(payments.verifiedAt),
        notInArray(payments.paymentStatus, ["Paid", "Partially Paid"])
      )
    )
    .returning();

  let row = updated;
  let alreadyVerified = false;
  if (!row) {
    alreadyVerified = true;
    const [latest] = await db
      .select()
      .from(payments)
      .where(eq(payments.id, existing.id))
      .limit(1);
    row = latest;
  }

  const record = serializePayment(row);
  await syncVerifiedPaymentToFirestore(record);
  await syncEnquiryPaymentStatus(record.enquiryId, record.paymentStatus);

  const [enquiry] = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.enquiryId, record.enquiryId))
    .limit(1);

  const receipt = enquiry
    ? buildVerifiedPaymentReceipt({
        payment: record,
        eventType: enquiry.eventType,
        eventDate: enquiry.eventDate,
      })
    : null;

  return { record, receipt, alreadyVerified };
}

/**
 * Verifies Razorpay signature + server-fetched captured payment details and marks
 * Paid/Partially Paid ONLY after verification succeeds. Idempotent if already verified
 * with the same Razorpay payment ID.
 */
export async function handlePaymentSuccess(params: {
  paymentId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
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

  // Idempotent return if this exact Razorpay payment was already verified (e.g., webhook arrived first)
  if (
    (existing.paymentStatus === "Paid" ||
      existing.paymentStatus === "Partially Paid") &&
    existing.verifiedAt &&
    existing.gatewayPaymentId === params.razorpayPaymentId &&
    existing.gatewayOrderId === params.razorpayOrderId
  ) {
    const record = serializePayment(existing);
    const receipt = await getVerifiedReceiptForPayment({
      paymentId: record.paymentId,
      enquiryId: record.enquiryId,
    });
    return { verified: true, payment: record, receipt };
  }

  if (
    existing.paymentStatus === "Paid" ||
    existing.paymentStatus === "Partially Paid" ||
    existing.verifiedAt
  ) {
    return { verified: false, error: "Payment is already verified." };
  }

  if (
    !existing.gatewayOrderId ||
    existing.gatewayOrderId !== params.razorpayOrderId
  ) {
    return { verified: false, error: "Gateway order reference mismatch." };
  }

  const verification = await verifyPaymentTransaction({
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    razorpaySignature: params.razorpaySignature,
    expectedAmountInr: existing.amount,
  });

  if (!verification.verified) {
    return {
      verified: false,
      error: verification.reason || "Payment verification failed.",
    };
  }

  const result = await markPaymentVerified({
    existing,
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    verifiedAtIso: verification.verifiedAt || new Date().toISOString(),
    gatewayMethod: verification.gatewayMethod,
  });

  return { verified: true, payment: result.record, receipt: result.receipt };
}

/**
 * Processes Razorpay webhooks with raw-body HMAC signature verification and
 * idempotent event deduplication (`payment_webhook_events` + atomic state checks).
 */
export async function processRazorpayWebhook(params: {
  rawBody: string;
  signature: string;
  eventId?: string;
}): Promise<{
  ok: boolean;
  statusCode: number;
  duplicate?: boolean;
  handledEvent?: string;
  message: string;
}> {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET?.trim()) {
    return {
      ok: false,
      statusCode: 503,
      message: "RAZORPAY_WEBHOOK_SECRET is not configured.",
    };
  }

  if (!verifyRazorpayWebhookSignature(params.rawBody, params.signature)) {
    return {
      ok: false,
      statusCode: 400,
      message: "Invalid Razorpay webhook signature.",
    };
  }

  let payload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          status?: string;
          captured?: boolean;
          method?: string;
          notes?: Record<string, string>;
        };
      };
      order?: {
        entity?: {
          id?: string;
          receipt?: string;
          amount?: number;
          amount_paid?: number;
          status?: string;
        };
      };
    };
  };

  try {
    payload = JSON.parse(params.rawBody);
  } catch {
    return { ok: false, statusCode: 400, message: "Invalid webhook JSON body." };
  }

  const eventType = payload.event || "unknown";
  const paymentEntity = payload.payload?.payment?.entity;
  const orderEntity = payload.payload?.order?.entity;
  const gatewayPaymentId = paymentEntity?.id || "";
  const gatewayOrderId =
    paymentEntity?.order_id || orderEntity?.id || "";

  const eventKey =
    params.eventId?.trim() ||
    `${eventType}:${gatewayPaymentId || gatewayOrderId || crypto.createHash("sha256").update(params.rawBody).digest("hex")}`;

  // Atomic idempotent deduplication insert
  const insertedEvent = await db
    .insert(paymentWebhookEvents)
    .values({
      eventKey,
      eventType,
      gatewayOrderId,
      gatewayPaymentId,
    })
    .onConflictDoNothing({ target: paymentWebhookEvents.eventKey })
    .returning();

  if (insertedEvent.length === 0) {
    return {
      ok: true,
      statusCode: 200,
      duplicate: true,
      handledEvent: eventType,
      message: "Duplicate webhook ignored idempotently.",
    };
  }

  if (eventType !== "payment.captured" && eventType !== "order.paid" && eventType !== "payment.failed") {
    return {
      ok: true,
      statusCode: 200,
      handledEvent: eventType,
      message: `Webhook event "${eventType}" acknowledged.`,
    };
  }

  // Locate internal payment record by note.paymentId, receipt, or gatewayOrderId
  const notePaymentId = paymentEntity?.notes?.paymentId || orderEntity?.receipt || "";
  let existing: typeof payments.$inferSelect | undefined;

  if (notePaymentId) {
    const [byId] = await db
      .select()
      .from(payments)
      .where(eq(payments.paymentId, notePaymentId))
      .limit(1);
    existing = byId;
  }

  if (!existing && gatewayOrderId) {
    const [byOrder] = await db
      .select()
      .from(payments)
      .where(eq(payments.gatewayOrderId, gatewayOrderId))
      .limit(1);
    existing = byOrder;
  }

  if (!existing) {
    return {
      ok: true,
      statusCode: 200,
      handledEvent: eventType,
      message: "Webhook verified; no matching studio payment record found.",
    };
  }

  if (eventType === "payment.failed") {
    await updateUnverifiedStatus(existing.paymentId, existing.enquiryId, "Failed");
    return {
      ok: true,
      statusCode: 200,
      handledEvent: eventType,
      message: "Failed payment webhook recorded safely.",
    };
  }

  // Verify captured payment via live Razorpay lookup when available + check amount/currency
  if (!gatewayPaymentId || !gatewayOrderId) {
    return {
      ok: false,
      statusCode: 400,
      handledEvent: eventType,
      message: "Webhook payload missing Razorpay payment or order identifier.",
    };
  }

  const expectedPaise = Math.round(existing.amount * 100);
  const livePayment = await fetchRazorpayTestPayment(gatewayPaymentId);

  if (
    (livePayment.order_id && livePayment.order_id !== gatewayOrderId) ||
    (existing.gatewayOrderId && existing.gatewayOrderId !== gatewayOrderId) ||
    livePayment.amount !== expectedPaise ||
    livePayment.currency.toUpperCase() !== "INR" ||
    livePayment.status !== "captured" ||
    !livePayment.captured
  ) {
    return {
      ok: false,
      statusCode: 400,
      handledEvent: eventType,
      message: "Webhook payment details failed server-side amount/capture verification.",
    };
  }

  await markPaymentVerified({
    existing,
    razorpayOrderId: gatewayOrderId,
    razorpayPaymentId: gatewayPaymentId,
    verifiedAtIso: new Date().toISOString(),
    gatewayMethod: livePayment.method || paymentEntity?.method,
  });

  return {
    ok: true,
    statusCode: 200,
    handledEvent: eventType,
    message: "Webhook verified and payment persisted.",
  };
}

export async function handlePaymentFailure(
  paymentId: string,
  enquiryId?: string
): Promise<PaymentRecord | null> {
  return updateUnverifiedStatus(paymentId, enquiryId, "Failed");
}

export async function handlePaymentCancellation(
  paymentId: string,
  enquiryId?: string
): Promise<PaymentRecord | null> {
  return updateUnverifiedStatus(paymentId, enquiryId, "Cancelled");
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
  enquiryId: string | undefined,
  nextStatus: "Failed" | "Cancelled"
): Promise<PaymentRecord | null> {
  const [existing] = await db
    .select()
    .from(payments)
    .where(eq(payments.paymentId, paymentId))
    .limit(1);

  if (!existing) return null;
  if (enquiryId && existing.enquiryId !== enquiryId) return null;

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
    .where(
      and(
        eq(payments.id, existing.id),
        isNull(payments.verifiedAt),
        notInArray(payments.paymentStatus, ["Paid", "Partially Paid"])
      )
    )
    .returning();

  if (!updated) {
    throw new Error("Verified payment records cannot be modified.");
  }

  const record = serializePayment(updated);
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
