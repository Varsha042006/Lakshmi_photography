import type { Metadata } from "next";
import { Phone, Mail, MapPin, MessageCircle, ExternalLink } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { AmbientGoldDust3D } from "@/components/three/AmbientGoldDust3D";
import { BookingEnquiryForm } from "@/components/booking/BookingEnquiryForm";
import { getPublicSettings } from "@/lib/public-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Book Your Event",
  description:
    "Contact Lakshmi Photography in Davangere, Karnataka to enquire about wedding, engagement, naming ceremony, housewarming, and event photography packages.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const [settings, params] = await Promise.all([
    getPublicSettings(),
    searchParams,
  ]);

  const cleanPhone = settings.phone.replace(/\D/g, "").slice(-10);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar whatsappNumber={settings.whatsapp} />

      <main className="flex-1">
        {/* Atmospheric Photographic Header */}
        <section className="relative pt-36 pb-20 px-4 sm:px-6 lg:px-10 bg-[#29251F] text-[#FAF8F2] overflow-hidden">
          <img
            src={EDITORIAL_IMAGERY.contactBackdrop}
            alt="Lakshmi Photography Davangere Booking Backdrop"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#29251F]/70 via-[#29251F]/60 to-[#29251F]/90" />
          <AmbientGoldDust3D count={28} />

          <header className="relative z-10 text-center max-w-3xl mx-auto">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#E6C98B] mb-4">
              Get in Touch
            </p>
            <h1 className="font-playfair text-4xl sm:text-6xl font-normal">
              Let&apos;s Begin Your Story
            </h1>
            <div className="w-16 h-[1px] bg-[#B99A60] mx-auto my-6" />
            <p className="text-sm sm:text-base text-[#EAE3D6]/85 leading-relaxed">
              Reach out to check date availability, discuss ceremony coverage,
              or request custom photography packages in Davangere and across
              Karnataka.
            </p>
          </header>
        </section>

        <section className="py-16 sm:py-20 px-5 sm:px-8 lg:px-14 -mt-10 relative z-20">
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Direct Contact Details */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white border border-[#B99A60]/35 shadow-[0_24px_60px_rgba(41,37,31,0.08)] p-8 space-y-6">
                <div>
                  <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60] mb-2">
                    Studio Details
                  </p>
                  <h2 className="font-playfair text-2xl">
                    {settings.businessName}
                  </h2>
                </div>

                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#B99A60] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-[#29251F]">Location</p>
                      <p className="text-[#817363]">{settings.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-[#B99A60] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-[#29251F]">Phone</p>
                      <a
                        href={`tel:+91${cleanPhone}`}
                        className="text-[#817363] hover:text-[#B99A60] transition-colors"
                      >
                        +91 {cleanPhone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="w-5 h-5 text-[#B99A60] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-[#29251F]">Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-[#817363] hover:text-[#B99A60] transition-colors break-all"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EAE3D6] space-y-3">
                  <a
                    href={`tel:+91${cleanPhone}`}
                    className="flex items-center justify-center gap-2 w-full py-3 border border-[#29251F] text-[#29251F] text-[11px] tracking-[0.2em] uppercase hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    Call Now
                  </a>

                  <a
                    href={buildWhatsAppUrl({ whatsappNumber: settings.whatsapp })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-[#B99A60] text-[#29251F] text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>

              {/* Davangere Map Embed & Directions */}
              <div className="bg-white border border-[#B99A60]/35 shadow-[0_20px_50px_rgba(41,37,31,0.06)] p-4 space-y-3">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAE3D6]">
                  <iframe
                    title="Honda Circle, Davalpete, Davanagere Location Map"
                    src="https://maps.google.com/maps?q=Honda%20Circle,%20Davalpete,%20Davanagere,%20Karnataka,%20India&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs text-[#817363]">
                    Honda Circle, Davalpete, Davanagere
                  </span>
                  <a
                    href="https://maps.google.com/?q=Honda+Circle,Davalpete,Davanagere,Karnataka,India"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] tracking-[0.16em] uppercase text-[#B99A60] hover:text-[#29251F]"
                  >
                    Open Maps <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </aside>

            {/* Floating Booking Enquiry Form Container */}
            <section id="booking-form" className="lg:col-span-8 scroll-mt-32">
              <div className="p-2 sm:p-3 bg-white/80 backdrop-blur-md border border-[#B99A60]/45 shadow-[0_32px_75px_rgba(41,37,31,0.12)]">
                <div className="px-4 sm:px-6 pt-5 pb-2">
                  <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60] mb-1">
                    Booking Enquiry Form
                  </p>
                  <h2 className="font-playfair text-3xl font-normal">
                    Request Date Availability &amp; Package Details
                  </h2>
                </div>

                <BookingEnquiryForm
                  defaultEventType={params.event || ""}
                  whatsappNumber={settings.whatsapp}
                />
              </div>
            </section>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
