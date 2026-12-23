export const PAYMENT_STATUSES = [
  "Not Paid",
  "Payment Initiated",
  "Paid",
  "Partially Paid",
  "Failed",
  "Cancelled",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type PaymentPurpose =
  | "Agreed Studio Payment"
  | "Agreed Advance"
  | "Agreed Balance / Full Payment";

export type PaymentMethodGroup = "UPI" | "Cards" | "Other";

export type PaymentMethodId =
  | "upi_gpay"
  | "upi_phonepe"
  | "upi_paytm"
  | "upi_other"
  | "card_credit"
  | "card_debit"
  | "netbanking";

export interface PaymentMethodOption {
  id: PaymentMethodId;
  group: PaymentMethodGroup;
  label: string;
  subtitle: string;
}

export interface PublicPaymentConfig {
  currency: "INR";
  paymentsEnabled: boolean;
  minAmountInr: number;
  maxAmountInr: number;
  gateway: "razorpay";
  gatewayConfigured: boolean;
  razorpayMode: "live" | "test" | "unconfigured";
  unavailableMessage: string;
}

export interface PaymentRecord {
  id: number;
  paymentId: string;
  enquiryId: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  currency: string;
  paymentPurpose: PaymentPurpose;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  gateway: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  createdAt: string;
  updatedAt: string;
  verifiedAt: string | null;
}

export interface VerifiedPaymentReceipt {
  receiptNumber: string;
  paymentId: string;
  enquiryId: string;
  customerName: string;
  customerPhone: string;
  eventType: string;
  eventDate: string;
  paymentPurpose: PaymentPurpose;
  paymentMethod: string;
  amount: number;
  currency: string;
  paymentStatus: "Paid" | "Partially Paid";
  gateway: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  verifiedAt: string;
  issuedBy: string;
  location: string;
}
