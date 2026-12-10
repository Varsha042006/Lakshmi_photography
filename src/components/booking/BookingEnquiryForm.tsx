"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { EVENT_TYPES } from "@/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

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
    eventType: string;
    eventDate: string;
    eventLocation: string;
  } | null>(null);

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
        headers: { "Content-Type": "application/json" },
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

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please try again.");
        return;
      }

      setSubmittedEnquiry({
        enquiryId: data.enquiry.enquiryId,
        customerName: data.enquiry.customerName,
        eventType: data.enquiry.eventType,
        eventDate: data.enquiry.eventDate,
        eventLocation: data.enquiry.eventLocation,
      });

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

    return (
      <div className="bg-white border border-[#B99A60]/40 p-8 sm:p-10 text-center space-y-5">
        <CheckCircle2 className="w-12 h-12 text-[#B99A60] mx-auto" />
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
          Enquiry Received &bull; Ref {submittedEnquiry.enquiryId}
        </p>
        <h3 className="font-playfair text-2xl sm:text-3xl text-[#29251F]">
          Thank You, {submittedEnquiry.customerName}
        </h3>
        <p className="text-sm text-[#817363] max-w-lg mx-auto leading-relaxed">
          We have received your enquiry for{" "}
          <strong className="text-[#29251F] font-medium">
            {submittedEnquiry.eventType}
          </strong>{" "}
          on{" "}
          <strong className="text-[#29251F] font-medium">
            {submittedEnquiry.eventDate}
          </strong>{" "}
          at {submittedEnquiry.eventLocation}. Please note that submitting an
          enquiry does not automatically confirm a booking—our studio will
          contact you shortly to confirm date availability and share tailored
          package details.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Send Details on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSubmittedEnquiry(null)}
            className="px-6 py-3.5 border border-[#B99A60]/50 text-[#29251F] text-xs tracking-[0.2em] uppercase hover:border-[#29251F] transition-colors"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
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
