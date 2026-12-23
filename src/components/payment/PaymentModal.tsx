"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  CreditCard,
  FlaskConical,
  IndianRupee,
  Info,
  Loader2,
  Lock,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { PAYMENT_METHOD_OPTIONS, formatINR } from "@/lib/payment/config";
import type {
  PaymentMethodGroup,
  PaymentMethodId,
  PaymentPurpose,
  PaymentStatus,
  PublicPaymentConfig,
  VerifiedPaymentReceipt,
} from "@/types/payment";
import { PaymentReceiptCard } from "./PaymentReceiptCard";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    backdropclose?: boolean;
  };
  handler: (response: RazorpaySuccessResponse) => void;
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (response: RazorpayFailureResponse) => void
  ) => void;
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => {
        razorpayScriptPromise = null;
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }

  return razorpayScriptPromise;
}

export interface PaymentEnquiryContext {
  enquiryId: string;
  customerName: string;
  customerPhone: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  paymentStatus: PaymentStatus;
}

interface PaymentModalProps {
  open: boolean;
  enquiry: PaymentEnquiryContext;
  initialConfig: PublicPaymentConfig;
  initialReceipt?: VerifiedPaymentReceipt | null;
  onCloseWithoutPayment: (latestStatus?: PaymentStatus) => void;
  onPaymentStatusChange?: (status: PaymentStatus) => void;
  onPaymentVerified?: (
    status: PaymentStatus,
    receipt: VerifiedPaymentReceipt | null
  ) => void;
}

const METHOD_GROUPS: { group: PaymentMethodGroup; title: string }[] = [
  { group: "UPI", title: "UPI" },
  { group: "Cards", title: "Cards" },
  { group: "Other", title: "Other Methods" },
];

const PURPOSE_LABELS: { value: PaymentPurpose; label: string }[] = [
  { value: "Agreed Studio Payment", label: "Agreed Studio Payment" },
  { value: "Agreed Advance", label: "Agreed Booking Advance" },
  { value: "Agreed Balance / Full Payment", label: "Agreed Full / Balance" },
];

function renderMethodIcon(methodId: PaymentMethodId) {
  if (methodId.startsWith("upi_")) {
    return <Smartphone className="w-4 h-4 text-[#B99A60]" />;
  }
  if (methodId.startsWith("card_")) {
    return <CreditCard className="w-4 h-4 text-[#B99A60]" />;
  }
  return <Building2 className="w-4 h-4 text-[#B99A60]" />;
}

export function PaymentModal({
  open,
  enquiry,
  initialConfig,
  initialReceipt = null,
  onCloseWithoutPayment,
  onPaymentStatusChange,
  onPaymentVerified,
}: PaymentModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [refreshedConfig, setRefreshedConfig] =
    useState<PublicPaymentConfig | null>(null);
  const config = refreshedConfig ?? initialConfig;

  const [amountInput, setAmountInput] = useState("");
  const [amountConfirmed, setAmountConfirmed] = useState(false);
  const [selectedPurpose, setSelectedPurpose] = useState<PaymentPurpose>(
    "Agreed Studio Payment"
  );
  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethodId>("upi_gpay");

  const [paymentId, setPaymentId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    enquiry.paymentStatus || "Not Paid"
  );
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [gatewayMessage, setGatewayMessage] = useState("");
  const [verifiedReceipt, setVerifiedReceipt] =
    useState<VerifiedPaymentReceipt | null>(initialReceipt);

  const activeReceipt = verifiedReceipt ?? initialReceipt;

  // Refs prevent race conditions inside Razorpay checkout callbacks
  const checkoutSettledRef = useRef(false);

  const trimmedAmount = amountInput.trim();
  const parsedAmount = trimmedAmount === "" ? NaN : Number(trimmedAmount);
  const isWholePositiveInteger =
    trimmedAmount !== "" &&
    Number.isFinite(parsedAmount) &&
    Number.isInteger(parsedAmount) &&
    parsedAmount > 0;
  const isWithinLimits =
    isWholePositiveInteger &&
    parsedAmount >= config.minAmountInr &&
    parsedAmount <= config.maxAmountInr;

  const handleClose = useCallback(async () => {
    if (verifying) return;

    if (
      paymentId &&
      paymentStatus === "Payment Initiated"
    ) {
      try {
        await fetch("/api/payments/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentId,
            enquiryId: enquiry.enquiryId,
            action: "cancel",
          }),
        });
        setPaymentStatus("Cancelled");
        onPaymentStatusChange?.("Cancelled");
        onCloseWithoutPayment("Cancelled");
        return;
      } catch {
        // Enquiry stays saved even if closing offline
      }
    }
    onCloseWithoutPayment(paymentStatus);
  }, [
    enquiry.enquiryId,
    onCloseWithoutPayment,
    onPaymentStatusChange,
    paymentId,
    paymentStatus,
    verifying,
  ]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        void handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  const handleAmountChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, "");
    setAmountInput(cleaned);
    setAmountConfirmed(false);
    setError("");
    setGatewayMessage("");
  };

  const launchRazorpayCheckout = async (params: {
    razorpayKeyId: string;
    paymentId: string;
    orderId: string;
    amountInr: number;
  }) => {
    const loaded = await loadRazorpayCheckoutScript();
    if (!loaded || !window.Razorpay) {
      setError(
        "Unable to load Razorpay Checkout script. Please check your internet connection and retry."
      );
      return;
    }

    checkoutSettledRef.current = false;
    const digitsPhone = enquiry.customerPhone.replace(/\D/g, "");
    const prefillPhone =
      digitsPhone.length === 10
        ? `+91${digitsPhone}`
        : digitsPhone.length === 12 && digitsPhone.startsWith("91")
        ? `+${digitsPhone}`
        : enquiry.customerPhone;

    const rzp = new window.Razorpay({
      key: params.razorpayKeyId,
      amount: params.amountInr * 100,
      currency: "INR",
      name: "Lakshmi Photography",
      description: `${selectedPurpose} • Enquiry ${enquiry.enquiryId}`,
      order_id: params.orderId,
      prefill: {
        name: enquiry.customerName,
        contact: prefillPhone,
      },
      notes: {
        enquiryId: enquiry.enquiryId,
        paymentId: params.paymentId,
        eventType: enquiry.eventType,
        preferredMethod: selectedMethod,
      },
      theme: {
        color: "#B99A60",
      },
      modal: {
        escape: true,
        backdropclose: false,
        ondismiss: async () => {
          if (checkoutSettledRef.current) return;
          checkoutSettledRef.current = true;
          try {
            await fetch("/api/payments/status", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paymentId: params.paymentId,
                enquiryId: enquiry.enquiryId,
                action: "cancel",
              }),
            });
          } catch {
            // Non-blocking
          }
          setPaymentStatus("Cancelled");
          onPaymentStatusChange?.("Cancelled");
          setGatewayMessage(
            "Payment window closed before completion. Your booking enquiry remains saved—you may retry or continue without paying."
          );
        },
      },
      handler: async (response) => {
        checkoutSettledRef.current = true;
        setVerifying(true);
        setError("");
        setGatewayMessage("");

        try {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId: params.paymentId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            await fetch("/api/payments/status", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paymentId: params.paymentId,
                enquiryId: enquiry.enquiryId,
                action: "fail",
              }),
            }).catch(() => {});
            setPaymentStatus("Failed");
            onPaymentStatusChange?.("Failed");
            setError(
              verifyData.error ||
                "Server verification failed. Please retry or contact Lakshmi Photography."
            );
            return;
          }

          const nextStatus: PaymentStatus =
            verifyData.payment?.paymentStatus || "Paid";
          setPaymentStatus(nextStatus);
          onPaymentStatusChange?.(nextStatus);
          setVerifiedReceipt(verifyData.receipt ?? null);
          onPaymentVerified?.(nextStatus, verifyData.receipt ?? null);
        } catch {
          setError(
            "Network error while verifying your payment. Your enquiry stays saved—please check with the studio before retrying."
          );
        } finally {
          setVerifying(false);
        }
      },
    });

    rzp.on("payment.failed", async (failResp) => {
      checkoutSettledRef.current = true;
      await fetch("/api/payments/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: params.paymentId,
          enquiryId: enquiry.enquiryId,
          action: "fail",
        }),
      }).catch(() => {});

      setPaymentStatus("Failed");
      onPaymentStatusChange?.("Failed");
      setError(
        failResp?.error?.description ||
          "Payment could not be completed. Your booking enquiry remains saved—you may retry or continue without paying."
      );
    });

    rzp.open();
  };

  const refreshConfigAndInitiate = async () => {
    setError("");
    setGatewayMessage("");

    if (!isWholePositiveInteger) {
      setError(
        "Please enter a valid whole-rupee INR amount agreed upon with Lakshmi Photography."
      );
      return;
    }

    if (!isWithinLimits) {
      setError(
        `Please enter an amount between ${formatINR(config.minAmountInr)} and ${formatINR(config.maxAmountInr)}.`
      );
      return;
    }

    if (!amountConfirmed) {
      setError(
        `Please confirm that ${formatINR(parsedAmount)} is the payment amount agreed upon with Lakshmi Photography before proceeding.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const cfgRes = await fetch("/api/payments/config");
      const latestConfig: PublicPaymentConfig = cfgRes.ok
        ? await cfgRes.json()
        : config;
      setRefreshedConfig(latestConfig);

      if (!latestConfig.paymentsEnabled) {
        setError(
          "Online payments are temporarily unavailable. You may continue without paying."
        );
        return;
      }

      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: enquiry.enquiryId,
          paymentId: paymentId || undefined,
          amount: parsedAmount,
          paymentPurpose: selectedPurpose,
          paymentMethod: selectedMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate payment right now.");
        return;
      }

      const createdPaymentId = data.payment?.paymentId || paymentId;
      if (createdPaymentId) {
        setPaymentId(createdPaymentId);
      }

      const nextStatus: PaymentStatus =
        data.payment?.paymentStatus || "Not Paid";
      setPaymentStatus(nextStatus);
      onPaymentStatusChange?.(nextStatus);

      if (!data.gatewayAvailable || !data.razorpayKeyId || !data.payment?.gatewayOrderId) {
        setGatewayMessage(
          data.message ||
            "Online payment integration is coming soon. Please contact Lakshmi Photography for payment assistance."
        );
        return;
      }

      await launchRazorpayCheckout({
        razorpayKeyId: data.razorpayKeyId,
        paymentId: createdPaymentId,
        orderId: data.payment.gatewayOrderId,
        amountInr: data.payment.amount,
      });
    } catch {
      if (paymentId) {
        await fetch("/api/payments/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentId,
            enquiryId: enquiry.enquiryId,
            action: "fail",
          }),
        }).catch(() => {});
        setPaymentStatus("Failed");
        onPaymentStatusChange?.("Failed");
      }
      setError(
        "Unable to reach payment service. Your booking enquiry remains saved—you may retry or continue without paying."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#29251F]/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lp-payment-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              void handleClose();
            }
          }}
        >
          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-3xl bg-[#FAF8F2] border border-[#B99A60]/60 shadow-[0_36px_90px_rgba(0,0,0,0.45)] my-auto overflow-hidden"
          >
            {/* Brand Header */}
            <div className="bg-white border-b border-[#EAE3D6] px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
              <Logo variant="dark" href="" />
              <div className="flex items-center gap-3">
                {config.gatewayConfigured && config.razorpayMode === "test" ? (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 text-[10px] tracking-[0.18em] uppercase text-amber-800">
                    <FlaskConical className="w-3.5 h-3.5" />
                    Test Mode
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#817363]">
                    <Lock className="w-3.5 h-3.5 text-[#B99A60]" />
                    Optional Studio Payment
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void handleClose()}
                  aria-label="Close payment window"
                  className="p-2 border border-[#EAE3D6] text-[#29251F] hover:border-[#B99A60] hover:bg-[#FAF8F2] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {activeReceipt ? (
              <div className="p-5 sm:p-8 max-h-[82vh] overflow-y-auto">
                <PaymentReceiptCard
                  receipt={activeReceipt}
                  onDone={() =>
                    onCloseWithoutPayment(activeReceipt.paymentStatus)
                  }
                />
              </div>
            ) : (
              <div className="p-5 sm:p-8 space-y-6 max-h-[82vh] overflow-y-auto">
                {/* Title & Current Payment Status */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] tracking-[0.26em] uppercase text-[#B99A60]">
                      Enquiry Reference &bull; {enquiry.enquiryId}
                    </p>
                    <h2
                      id="lp-payment-modal-title"
                      className="font-playfair text-2xl sm:text-3xl text-[#29251F] font-normal mt-1"
                    >
                      Optional Booking Payment
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#B99A60]/35 text-[10px] tracking-[0.18em] uppercase text-[#29251F] self-start sm:self-auto">
                    Status: {paymentStatus}
                  </span>
                </div>

                {/* Enquiry & Customer Summary */}
                <div className="bg-white border border-[#EAE3D6] p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                      Customer Name
                    </p>
                    <p className="font-medium text-[#29251F] mt-0.5">
                      {enquiry.customerName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                      Phone Number
                    </p>
                    <p className="font-medium text-[#29251F] mt-0.5">
                      {enquiry.customerPhone}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                      Event Type
                    </p>
                    <p className="font-medium text-[#29251F] mt-0.5">
                      {enquiry.eventType}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                      Event Date
                    </p>
                    <p className="font-medium text-[#29251F] mt-0.5">
                      {enquiry.eventDate}
                    </p>
                  </div>
                </div>

                {/* Guidance Message from Photographer */}
                <div className="flex items-start gap-3 bg-white border-l-2 border-[#B99A60] border-t border-r border-b border-[#EAE3D6] p-4 text-xs sm:text-sm text-[#29251F]">
                  <PhoneCall className="w-4 h-4 text-[#B99A60] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Please enter the payment amount agreed upon with Lakshmi
                    Photography. Contact the photographer if you have not
                    discussed the payment amount yet.
                  </p>
                </div>

                {/* Test Mode UPI / Cards / Netbanking Sandbox Note */}
                {config.gatewayConfigured && config.razorpayMode === "test" && (
                  <div className="flex items-start gap-3 bg-amber-50/70 border border-amber-200 p-4 text-xs text-amber-950">
                    <FlaskConical className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1 leading-relaxed">
                      <p className="font-medium uppercase tracking-[0.14em] text-[10px] text-amber-900">
                        Razorpay Test Mode Guide (Sandbox Only)
                      </p>
                      <p>
                        <strong>UPI Testing:</strong> Enter{" "}
                        <code className="px-1.5 py-0.5 bg-white border border-amber-200 font-mono">
                          success@razorpay
                        </code>{" "}
                        (for success) or{" "}
                        <code className="px-1.5 py-0.5 bg-white border border-amber-200 font-mono">
                          failure@razorpay
                        </code>{" "}
                        (for failure) inside Razorpay Checkout. Do{" "}
                        <strong>not</strong> enter a real UPI ID or scan the
                        Test Mode QR code with a live UPI app.
                      </p>
                      <p>
                        <strong>Cards &amp; Net Banking:</strong> Select any
                        supported Razorpay test card or test Net Banking option
                        in the checkout popup.
                      </p>
                    </div>
                  </div>
                )}

                {/* Customer-Entered INR Amount & Confirmation */}
                <div className="bg-white border border-[#EAE3D6] p-4 sm:p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label
                        htmlFor="lp-agreed-amount"
                        className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
                      >
                        Agreed Payment Amount ({config.currency}) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#817363]">
                          <IndianRupee className="w-4 h-4" />
                        </span>
                        <input
                          id="lp-agreed-amount"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={amountInput}
                          onChange={(e) => handleAmountChange(e.target.value)}
                          placeholder="Enter agreed amount"
                          className="w-full pl-10 pr-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-base font-medium text-[#29251F]"
                        />
                      </div>
                      <p className="text-[11px] text-[#817363] mt-1.5">
                        Valid range: {formatINR(config.minAmountInr)} to{" "}
                        {formatINR(config.maxAmountInr)} (INR)
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="lp-payment-purpose"
                        className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
                      >
                        Payment Note (Optional)
                      </label>
                      <select
                        id="lp-payment-purpose"
                        value={selectedPurpose}
                        onChange={(e) =>
                          setSelectedPurpose(e.target.value as PaymentPurpose)
                        }
                        className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
                      >
                        {PURPOSE_LABELS.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-[#817363] mt-1.5">
                        Linked to Enquiry {enquiry.enquiryId}
                      </p>
                    </div>
                  </div>

                  {/* Live INR Display Banner */}
                  <div className="bg-[#29251F] text-[#FAF8F2] px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase text-[#E6C98B]">
                        Amount Entered ({config.currency})
                      </p>
                      <p className="text-xs text-[#EAE3D6]/75 mt-0.5">
                        {selectedPurpose}
                      </p>
                    </div>
                    <p className="font-playfair text-2xl sm:text-3xl text-[#FAF8F2]">
                      {isWholePositiveInteger
                        ? formatINR(parsedAmount)
                        : "₹0"}
                    </p>
                  </div>

                  {/* Explicit Amount Confirmation Before Proceeding */}
                  <label className="flex items-start gap-3 p-3.5 bg-[#FAF8F2] border border-[#B99A60]/45 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={amountConfirmed}
                      disabled={!isWithinLimits}
                      onChange={(e) => {
                        setAmountConfirmed(e.target.checked);
                        setError("");
                      }}
                      className="mt-1 h-4 w-4 accent-[#B99A60] disabled:opacity-50"
                    />
                    <span className="text-xs sm:text-sm text-[#29251F] leading-relaxed">
                      {isWithinLimits ? (
                        <>
                          I confirm that{" "}
                          <strong>{formatINR(parsedAmount)}</strong> is the
                          exact payment amount agreed upon with Lakshmi
                          Photography.
                        </>
                      ) : (
                        <>
                          Enter a valid INR amount above (
                          {formatINR(config.minAmountInr)} &ndash;{" "}
                          {formatINR(config.maxAmountInr)}) to confirm before
                          proceeding.
                        </>
                      )}
                    </span>
                  </label>
                </div>

                {/* Payment Methods UI (Razorpay Standard Checkout) */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <p className="text-[11px] tracking-[0.22em] uppercase text-[#817363]">
                      Supported Payment Methods
                    </p>
                    <p className="text-[11px] text-[#817363]">
                      {config.gatewayConfigured
                        ? config.razorpayMode === "test"
                          ? "Razorpay Standard Checkout (Test Mode)"
                          : "Secured by Razorpay Standard Checkout (UPI, Cards & Net Banking)"
                        : "Razorpay credentials pending"}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {METHOD_GROUPS.map(({ group, title }) => {
                      const items = PAYMENT_METHOD_OPTIONS.filter(
                        (m) => m.group === group
                      );
                      return (
                        <div key={group} className="space-y-2">
                          <p className="text-[10px] tracking-[0.22em] uppercase text-[#B99A60] font-medium">
                            {title}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {items.map((method) => {
                              const isSelected = selectedMethod === method.id;
                              return (
                                <button
                                  key={method.id}
                                  type="button"
                                  onClick={() => setSelectedMethod(method.id)}
                                  className={`flex items-center justify-between gap-3 p-3.5 border text-left transition-all ${
                                    isSelected
                                      ? "bg-white border-[#B99A60] shadow-sm"
                                      : "bg-white/70 border-[#EAE3D6] hover:border-[#B99A60]/60"
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="p-2 bg-[#FAF8F2] border border-[#EAE3D6]">
                                      {renderMethodIcon(method.id)}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-sm font-medium text-[#29251F]">
                                        {method.label}
                                      </p>
                                      <p className="text-[11px] text-[#817363] truncate">
                                        {method.subtitle}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                      isSelected
                                        ? "border-[#B99A60] bg-[#B99A60]"
                                        : "border-[#817363]/40"
                                    }`}
                                  >
                                    {isSelected && (
                                      <CheckCircle2 className="w-3 h-3 text-[#29251F]" />
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Security Notice */}
                <div className="flex items-start gap-3 bg-white border border-[#EAE3D6] p-4 text-xs text-[#817363]">
                  <ShieldCheck className="w-4 h-4 text-[#B99A60] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Security &amp; Verification: Lakshmi Photography never
                    collects or stores card numbers, CVV, or UPI PINs. All
                    payments are created via Razorpay Orders and verified
                    cryptographically on our server before issuing a receipt.
                  </p>
                </div>

                {/* Verifying Banner */}
                {verifying && (
                  <div
                    role="status"
                    className="flex items-center gap-3 p-4 bg-white border border-[#B99A60] text-xs sm:text-sm text-[#29251F]"
                  >
                    <Loader2 className="w-4 h-4 text-[#B99A60] animate-spin shrink-0" />
                    <p>
                      Verifying your Razorpay signature and amount on our server...
                    </p>
                  </div>
                )}

                {/* Validation Error / Notice */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-4 bg-white border-l-2 border-red-700 text-xs sm:text-sm text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}

                {gatewayMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-3 p-4 bg-white border border-[#B99A60] text-xs sm:text-sm text-[#29251F]"
                  >
                    <Info className="w-4 h-4 text-[#B99A60] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-medium">{gatewayMessage}</p>
                      <p className="text-xs text-[#817363]">
                        Enquiry ID: <strong>{enquiry.enquiryId}</strong> &bull;
                        Amount:{" "}
                        <strong>
                          {isWholePositiveInteger
                            ? formatINR(parsedAmount)
                            : "—"}
                        </strong>{" "}
                        &bull; Payment Status: <strong>{paymentStatus}</strong>
                      </p>
                    </div>
                  </div>
                )}

                {/* Action Footer */}
                <div className="pt-2 border-t border-[#EAE3D6] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={verifying}
                    onClick={() => void handleClose()}
                    className="px-6 py-3.5 border border-[#B99A60]/60 bg-white text-[#29251F] text-[11px] tracking-[0.2em] uppercase hover:border-[#29251F] transition-colors text-center disabled:opacity-60"
                  >
                    Continue Without Payment
                  </button>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {gatewayMessage || paymentStatus === "Failed" || paymentStatus === "Cancelled" ? (
                      <button
                        type="button"
                        onClick={() => void refreshConfigAndInitiate()}
                        disabled={submitting || verifying || !isWithinLimits || !amountConfirmed}
                        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                        <span>Retry Payment</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void refreshConfigAndInitiate()}
                        disabled={submitting || verifying || !isWithinLimits || !amountConfirmed}
                        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Wallet className="w-4 h-4" />
                        )}
                        <span>
                          {submitting
                            ? "Opening Razorpay..."
                            : isWithinLimits && amountConfirmed
                            ? `Pay ${formatINR(parsedAmount)} Securely`
                            : "Confirm Amount to Proceed"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
