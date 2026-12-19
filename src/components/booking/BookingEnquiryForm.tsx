"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageCircle, Wallet } from "lucide-react";
import { EVENT_TYPES } from "@/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type {
  PaymentStatus,
  PublicPaymentConfig,
  VerifiedPaymentReceipt,
} from "@/types/payment";
import { PaymentModal } from "@/components/payment/PaymentModal";

const DEFAULT_PUBLIC_PAYMENT_CONFIG: PublicPaymentConfig = {
  currency: "INR",
  paymentsEnabled: true,
  minAmountInr: 100,
  maxAmountInr: 500000,
  gateway: "razorpay",
  gatewayConfigured: false,
  razorpayMode: "unconfigured",
  unavailableMessage:
    "Online payment integration is coming soon. Please contact Lakshmi Photography for payment assistance.",
};

interface BookingEnquiryFormProps {
  defaultEventType?: string;
  whatsappNumber?: string;
}

export function BookingEnquiryForm({
  defaultEventType = "",
  whatsappNumber = "919945940956",
}: BookingEnquiryFormProps) {
  const initialEvent = EVENT_TYPES.includes(
    defaultEventType as (typeof EVENT_TYPES)[number]
  )
    ? defaultEventType
    : EVENT_TYPES[0];

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState(initialEvent);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedEnquiry, setSubmittedEnquiry] = useState<{
    enquiryId: string;
    customerName: string;
    customerPhone: string;
    eventType: string;
    eventDate: string;
    eventLocation: string;
    paymentStatus: PaymentStatus;
  } | null>(null);
  const [paymentConfig, setPaymentConfig] =
    useState<PublicPaymentConfig | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [continuedWithoutPayment, setContinuedWithoutPayment] = useState(false);
  const [verifiedReceipt, setVerifiedReceipt] =
    useState<VerifiedPaymentReceipt | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/payments/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicPaymentConfig | null) => {
        if (active && data) setPaymentConfig(data);
      })
      .catch(() => {
        // Non-blocking: enquiries always succeed even if payment config fails to load
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const digits = phone.replace(/\D/g, "");
    const cleanPhone =
      digits.length === 12 && digits.startsWith("91")
        ? digits.slice(2)
        : digits;

    if (!customerName.trim() || customerName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!eventDate) {
      setError("Please select your preferred event date.");
      return;
    }
    if (!eventLocation.trim()) {
      setError("Please enter your event location or city.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          customerName,
          phone: cleanPhone,
          email,
          eventType,
          eventDate,
          eventLocation,
          message,
          website,
        }),
      });

      const rawText = await res.text();
      let data: {
        error?: string;
        enquiry?: {
          enquiryId: string;
          customerName: string;
          phone?: string;
          eventType: string;
          eventDate: string;
          eventLocation: string;
          paymentStatus?: PaymentStatus;
        };
      } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!res.ok || !data.enquiry) {
        setError(
          data.error ||
            `Unable to submit enquiry (HTTP ${res.status}). Please verify DATABASE_URL on Vercel or try WhatsApp below.`
        );
        return;
      }

      setSubmittedEnquiry({
        enquiryId: data.enquiry.enquiryId,
        customerName: data.enquiry.customerName,
        customerPhone: data.enquiry.phone || cleanPhone,
        eventType: data.enquiry.eventType,
        eventDate: data.enquiry.eventDate,
        eventLocation: data.enquiry.eventLocation,
        paymentStatus: data.enquiry.paymentStatus || "Not Paid",
      });
      setContinuedWithoutPayment(false);
      setVerifiedReceipt(null);

      setCustomerName("");
      setPhone("");
      setEmail("");
      setEventDate("");
      setEventLocation("");
      setMessage("");
    } catch {
      setError("Network error while sending enquiry. Please try WhatsApp below.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedEnquiry) {
    const waUrl = buildWhatsAppUrl({
      whatsappNumber,
      eventType: submittedEnquiry.eventType,
      eventDate: submittedEnquiry.eventDate,
      location: submittedEnquiry.eventLocation,
      customerName: submittedEnquiry.customerName,
      enquiryId: submittedEnquiry.enquiryId,
    });

    const activePaymentConfig = paymentConfig ?? DEFAULT_PUBLIC_PAYMENT_CONFIG;
    const showPayNow = activePaymentConfig.paymentsEnabled;

    return (
      <>
        <div className="bg-white border border-[#B99A60]/40 p-6 sm:p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#B99A60] mx-auto" />
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
            Enquiry Received &bull; Ref {submittedEnquiry.enquiryId}
          </p>
          <h3 className="font-playfair text-2xl sm:text-3xl text-[#29251F]">
            Thank You, {submittedEnquiry.customerName}
          </h3>
          <p className="text-sm text-[#29251F]/90 max-w-lg mx-auto leading-relaxed">
            Your enquiry has been submitted successfully! Would you like to make
            an optional payment now, or continue without paying?
          </p>

          <div className="max-w-lg mx-auto bg-[#FAF8F2] border border-[#EAE3D6] p-4 grid grid-cols-2 gap-3 text-left text-xs">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                Event
              </p>
              <p className="font-medium text-[#29251F]">
                {submittedEnquiry.eventType}
              </p>
            </div>
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                Date &amp; Location
              </p>
              <p className="font-medium text-[#29251F]">
                {submittedEnquiry.eventDate} &bull;{" "}
                {submittedEnquiry.eventLocation}
              </p>
            </div>
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                Enquiry ID
              </p>
              <p className="font-medium text-[#29251F]">
                {submittedEnquiry.enquiryId}
              </p>
            </div>
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                Payment Status
              </p>
              <p className="font-medium text-[#29251F]">
                {submittedEnquiry.paymentStatus}
              </p>
            </div>
          </div>

          {continuedWithoutPayment && (
            <div className="max-w-lg mx-auto p-3.5 bg-[#FAF8F2] border border-[#B99A60]/45 text-xs text-[#29251F]">
              Continuing without payment. Your enquiry (
              <strong>{submittedEnquiry.enquiryId}</strong>) is saved and our
              studio will reach out shortly to confirm date availability.
            </div>
          )}

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
            {verifiedReceipt ? (
              <button
                type="button"
                onClick={() => setPaymentModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#B99A60] text-[#29251F] text-xs tracking-[0.2em] uppercase font-medium hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                View Payment Receipt
              </button>
            ) : (
              <>
                {showPayNow && (
                  <button
                    type="button"
                    onClick={() => {
                      setContinuedWithoutPayment(false);
                      setPaymentModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#B99A60] text-[#29251F] text-xs tracking-[0.2em] uppercase font-medium hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
                  >
                    <Wallet className="w-4 h-4" />
                    Pay Now
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setContinuedWithoutPayment(true)}
                  className="px-6 py-3.5 border border-[#29251F] text-[#29251F] text-xs tracking-[0.2em] uppercase hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
                >
                  Continue Without Payment
                </button>
              </>
            )}

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Send Details on WhatsApp
            </a>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setSubmittedEnquiry(null);
                setContinuedWithoutPayment(false);
                setVerifiedReceipt(null);
              }}
              className="text-[11px] tracking-[0.2em] uppercase text-[#817363] hover:text-[#29251F] underline underline-offset-4"
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>

        {showPayNow && (
          <PaymentModal
            open={paymentModalOpen}
            enquiry={submittedEnquiry}
            initialConfig={activePaymentConfig}
            initialReceipt={verifiedReceipt}
            onPaymentStatusChange={(status) =>
              setSubmittedEnquiry((prev) =>
                prev ? { ...prev, paymentStatus: status } : prev
              )
            }
            onPaymentVerified={(status, receipt) => {
              setSubmittedEnquiry((prev) =>
                prev ? { ...prev, paymentStatus: status } : prev
              );
              setVerifiedReceipt(receipt);
            }}
            onCloseWithoutPayment={(latestStatus) => {
              setPaymentModalOpen(false);
              if (latestStatus !== "Paid" && latestStatus !== "Partially Paid") {
                setContinuedWithoutPayment(true);
              }
              if (latestStatus) {
                setSubmittedEnquiry((prev) =>
                  prev ? { ...prev, paymentStatus: latestStatus } : prev
                );
              }
            }}
          />
        )}
      </>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#B99A60]/30 p-6 sm:p-10 space-y-6"
      noValidate
    >
      {/* Hidden Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 bg-[#FAF8F2] border-l-2 border-red-700 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="customerName"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Customer Name *
          </label>
          <input
            id="customerName"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Mobile Number (India) *
          </label>
          <input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="email"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Email Address (Optional)
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
          />
        </div>

        <div>
          <label
            htmlFor="eventType"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Event Type *
          </label>
          <select
            id="eventType"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
          >
            {EVENT_TYPES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="eventDate"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Event Date *
          </label>
          <input
            id="eventDate"
            type="date"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
          />
        </div>

        <div>
          <label
            htmlFor="eventLocation"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Event Location *
          </label>
          <input
            id="eventLocation"
            type="text"
            required
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            placeholder="Venue / Town (e.g., Davangere)"
            className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
        >
          Additional Requirements
        </label>
        <textarea
          id="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your ceremony timings, number of days, or photography preferences..."
          className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <p className="text-xs text-[#817363]">
          Note: Submitting an enquiry checks availability and does not
          automatically confirm a booking.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <a
            href={buildWhatsAppUrl({
              whatsappNumber,
              eventType,
              eventDate,
              location: eventLocation,
              customerName,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#B99A60] text-[#29251F] text-[11px] tracking-[0.2em] uppercase hover:bg-[#FAF8F2] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#B99A60]" />
            WhatsApp Instead
          </a>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? "Sending Enquiry..." : "Submit Enquiry"}
          </button>
        </div>
      </div>
    </form>
  );
}
