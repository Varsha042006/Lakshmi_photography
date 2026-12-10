"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { EVENT_TYPES } from "@/types";

export function ReviewSubmissionForm() {
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [eventType, setEventType] = useState<string>(EVENT_TYPES[0]);
  const [reviewText, setReviewText] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmittedMsg("");

    if (!customerName.trim() || customerName.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (reviewText.trim().length < 10) {
      setError("Please share at least 10 characters about your experience.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          rating,
          eventType,
          reviewText,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit review.");
        return;
      }

      setSubmittedMsg(
        data.message ||
          "Thank you! Your review has been submitted for studio verification."
      );
      setCustomerName("");
      setRating(5);
      setReviewText("");
    } catch {
      setError("Network error while submitting review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedMsg) {
    return (
      <div className="bg-white border border-[#B99A60]/40 p-8 text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-[#B99A60] mx-auto" />
        <h3 className="font-playfair text-2xl text-[#29251F]">
          Thank You for Your Kind Words
        </h3>
        <p className="text-sm text-[#817363] max-w-md mx-auto leading-relaxed">
          {submittedMsg}
        </p>
        <button
          type="button"
          onClick={() => setSubmittedMsg("")}
          className="px-6 py-2.5 border border-[#B99A60] text-[#29251F] text-xs tracking-[0.2em] uppercase hover:bg-[#FAF8F2]"
        >
          Write Another Review
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#B99A60]/30 p-6 sm:p-10 space-y-6"
      noValidate
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="review-website">Website</label>
        <input
          id="review-website"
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
            htmlFor="review-name"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Your Name *
          </label>
          <input
            id="review-name"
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
            htmlFor="review-event"
            className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
          >
            Event Category *
          </label>
          <select
            id="review-event"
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

      <div>
        <span className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2">
          Your Rating *
        </span>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`w-6 h-6 ${
                  value <= rating
                    ? "fill-[#B99A60] text-[#B99A60]"
                    : "text-[#EAE3D6]"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs text-[#817363]">{rating} / 5</span>
        </div>
      </div>

      <div>
        <label
          htmlFor="review-text"
          className="block text-[11px] tracking-[0.2em] uppercase text-[#817363] mb-2"
        >
          Your Experience *
        </label>
        <textarea
          id="review-text"
          rows={4}
          required
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Share how Lakshmi Photography captured your celebration..."
          className="w-full px-4 py-3 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm text-[#29251F]"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#817363]">
          All submitted reviews are verified and approved by our studio team
          before appearing publicly.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors disabled:opacity-60 shrink-0"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </form>
  );
}
