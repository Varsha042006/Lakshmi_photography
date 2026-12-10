"use client";

import { MessageCircle, Phone } from "lucide-react";
import { AmbientGoldDust3D } from "@/components/three/AmbientGoldDust3D";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { BookingEnquiryForm } from "@/components/booking/BookingEnquiryForm";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";

interface BookingSectionProps {
  phone: string;
  whatsappNumber: string;
  location: string;
}

export function BookingSection({
  phone,
  whatsappNumber,
  location,
}: BookingSectionProps) {
  const cleanPhone = phone.replace(/\D/g, "").slice(-10);

  return (
    <section
      id="booking-experience"
      className="relative py-20 sm:py-28 px-5 sm:px-8 lg:px-14 bg-[#29251F] overflow-hidden"
    >
      {/* Full-Width Twilight Wedding Background */}
      <img
        src={EDITORIAL_IMAGERY.bookingBackdrop}
        alt="Indian Wedding Couple Under Floral Mandap — Lakshmi Photography"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#29251F]/78 via-[#29251F]/65 to-[#29251F]/88" />

      {/* Subtle Three.js Gold Dust Depth */}
      <AmbientGoldDust3D count={36} />

      <div className="max-w-[1600px] mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Editorial CTA + Floating Accent Frames */}
        <EditorialReveal className="lg:col-span-5 text-[#FAF8F2] space-y-6">
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#E6C98B]">
            Reserve Your Dates
          </p>
          <h2 className="font-playfair text-3xl sm:text-5xl font-normal leading-tight">
            Your Story Deserves to Be Captured.
          </h2>
          <div className="w-16 h-[1px] bg-[#B99A60]" />
          <p className="font-cormorant italic text-2xl text-[#EAE3D6]/90">
            Let&apos;s make your special moments timeless.
          </p>
          <p className="text-sm text-[#EAE3D6]/80 leading-relaxed">
            Share your celebration details for {location} and across Karnataka.
            We will confirm availability and share tailored package options.
          </p>

          {/* Layered Floating Wedding Accent Frames */}
          <div className="hidden sm:grid grid-cols-2 gap-4 max-w-sm pt-2">
            <DepthCard3D baseRotateDeg={-1.8} intensity={7}>
              <div className="bg-[#FAF8F2]/95 p-1.5 border border-[#B99A60]/65 shadow-xl">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={EDITORIAL_IMAGERY.bookingAccentLeft}
                    alt="Engagement Rings & Ceremony"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </DepthCard3D>
            <DepthCard3D baseRotateDeg={1.8} intensity={7}>
              <div className="bg-[#FAF8F2]/95 p-1.5 border border-[#B99A60]/65 shadow-xl translate-y-3">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={EDITORIAL_IMAGERY.bookingAccentRight}
                    alt="Floral Mandap Decor"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </DepthCard3D>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row lg:flex-col gap-3 max-w-xs">
            <a
              href={buildWhatsAppUrl({ whatsappNumber })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#B99A60] text-[#29251F] text-[11px] tracking-[0.22em] uppercase font-medium hover:bg-[#FAF8F2] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Contact on WhatsApp
            </a>
            <a
              href={`tel:+91${cleanPhone}`}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 border border-[#FAF8F2]/50 text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase hover:border-[#B99A60] hover:text-[#E6C98B] transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call +91 {cleanPhone}
            </a>
          </div>
        </EditorialReveal>

        {/* Floating Ivory Glassmorphic Booking Container */}
        <EditorialReveal delay={0.1} className="lg:col-span-7">
          <div className="p-2.5 sm:p-4 bg-[#FAF8F2]/16 backdrop-blur-md border border-[#B99A60]/60 shadow-[0_36px_85px_rgba(0,0,0,0.45)]">
            <BookingEnquiryForm whatsappNumber={whatsappNumber} />
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
