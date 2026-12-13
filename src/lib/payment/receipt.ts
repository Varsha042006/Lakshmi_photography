import type {
  PaymentPurpose,
  PaymentRecord,
  VerifiedPaymentReceipt,
} from "@/types/payment";

/**
 * Builds an official studio receipt ONLY for genuinely verified transactions
 * (`Paid` or `Partially Paid` with a non-null `verifiedAt` timestamp and real `gatewayPaymentId`).
 * Never generates fake receipts or fake transaction IDs for unverified payments.
 */
export function buildVerifiedPaymentReceipt(params: {
  payment: PaymentRecord;
  eventType: string;
  eventDate: string;
  studioLocation?: string;
}): VerifiedPaymentReceipt | null {
  const { payment, eventType, eventDate, studioLocation } = params;

  const isVerifiedStatus =
    payment.paymentStatus === "Paid" ||
    payment.paymentStatus === "Partially Paid";

  if (!isVerifiedStatus || !payment.verifiedAt || !payment.gatewayPaymentId) {
    return null;
  }

  return {
    receiptNumber: `RCPT-${payment.paymentId}`,
    paymentId: payment.paymentId,
    enquiryId: payment.enquiryId,
    customerName: payment.customerName,
    customerPhone: payment.customerPhone,
    eventType,
    eventDate,
    paymentPurpose: payment.paymentPurpose as PaymentPurpose,
    paymentMethod: payment.paymentMethod,
    amount: payment.amount,
    currency: payment.currency,
    paymentStatus: payment.paymentStatus as "Paid" | "Partially Paid",
    gateway: payment.gateway,
    gatewayOrderId: payment.gatewayOrderId,
    gatewayPaymentId: payment.gatewayPaymentId,
    verifiedAt: payment.verifiedAt,
    issuedBy: "Lakshmi Photography",
    location: studioLocation || "Honda Circle, Davalpete, Davanagere, Karnataka",
  };
}
