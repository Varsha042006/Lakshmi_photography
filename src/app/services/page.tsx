import type { Metadata } from "next";
import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { getActiveServices, getPublicSettings } from "@/lib/public-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  SERVICE_ACCENT_IMAGES,
  getVideoPoster,
  isVideoUrl,
} from "@/lib/imagery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photography Services in Davangere",
  description:
    "Explore wedding full packages, engagement photography, naming ceremonies, house opening ceremonies, birthday functions, and family event photography in Davangere, Karnataka.",
};

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getActiveServices(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar whatsappNumber={settings.whatsapp} />

      <main className="flex-1 pt-32 sm:pt-40">
        {/* Header */}
        <section className="px-4 sm:px-6 lg:px-10 pb-16 text-center max-w-3xl mx-auto">
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60] mb-4">
            Curated Event Coverage
          </p>
          <h1 className="font-playfair text-4xl sm:text-6xl font-normal">
            Our Photography Services
          </h1>
          <div className="w-16 h-[1px] bg-[#B99A60] mx-auto my-6" />
          <p className="text-sm sm:text-base text-[#817363] leading-relaxed">
            Every occasion carries its own rhythm and traditions. Explore our
            tailored photography services across Davangere and Karnataka—reach
            out for customized coverage plans.
          </p>
        </section>

        {/* Services Editorial List with 3D Depth Frames */}
        <section className="px-5 sm:px-8 lg:px-14 pb-20">
          <div className="max-w-[1600px] mx-auto space-y-16 lg:space-y-24">
            {services.map((service, index) => {
              const reversed = index % 2 === 1;
              const whatsappUrl = buildWhatsAppUrl({
                whatsappNumber: settings.whatsapp,
                eventType: service.title,
              });

              return (
                <div
                  key={service.id}
                  id={service.slug}
                  className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center bg-white border border-[#B99A60]/25 p-6 sm:p-10 lg:p-14 shadow-[0_24px_65px_rgba(41,37,31,0.06)]"
                >
                  <div
                    className={`lg:col-span-5 ${reversed ? "lg:order-2" : ""}`}
                  >
                    <DepthCard3D
                      baseRotateDeg={reversed ? 1.2 : -1.2}
                      intensity={8}
                      className="group"
                    >
                      <div className="bg-[#FAF8F2] p-3 border border-[#B99A60]/45 shadow-[0_22px_55px_rgba(41,37,31,0.12)]">
                        {isVideoUrl(service.imageUrl) ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="aspect-[4/5] overflow-hidden bg-[#29251F]">
                              <video
                                src={service.imageUrl}
                                poster={getVideoPoster(service.imageUrl)}
                                autoPlay
                                muted
                                loop
                                playsInline
                                controls
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {SERVICE_ACCENT_IMAGES[service.slug] &&
                              isVideoUrl(SERVICE_ACCENT_IMAGES[service.slug]) && (
                                <div className="aspect-[4/5] overflow-hidden bg-[#29251F]">
                                  <video
                                    src={SERVICE_ACCENT_IMAGES[service.slug]}
                                    poster={getVideoPoster(
                                      SERVICE_ACCENT_IMAGES[service.slug]
                                    )}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    controls
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                          </div>
                        ) : service.slug === "pre-wedding-shoot" &&
                          SERVICE_ACCENT_IMAGES[service.slug] ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                              <img
                                src={service.imageUrl}
                                alt={`${service.title} — Heritage Portrait`}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            </div>
                            <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                              <img
                                src={SERVICE_ACCENT_IMAGES[service.slug]}
                                alt={`${service.title} — Outdoor Couple Portrait`}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                            <img
                              src={service.imageUrl}
                              alt={`${service.title} — Lakshmi Photography Davangere`}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </div>
                        )}
                      </div>
                    </DepthCard3D>
                  </div>

                  <EditorialReveal
                    delay={0.08}
                    className={`lg:col-span-7 space-y-6 ${
                      reversed ? "lg:order-1" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-cormorant italic text-3xl text-[#B99A60]">
                        0{index + 1}
                      </span>
                      <span className="h-[1px] w-12 bg-[#B99A60]/60" />
                      <span className="text-[10px] tracking-[0.26em] uppercase text-[#817363]">
                        Lakshmi Photography
                      </span>
                    </div>

                    <h2 className="font-playfair text-3xl sm:text-4xl font-normal text-[#29251F]">
                      {service.title}
                    </h2>

                    <p className="text-base text-[#817363] leading-relaxed">
                      {service.description}
                    </p>

                    {service.features.length > 0 && (
                      <div className="pt-2">
                        <h3 className="text-[11px] tracking-[0.24em] uppercase text-[#29251F] font-medium mb-4">
                          Coverage Includes
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                          {service.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-center gap-2.5 text-sm text-[#29251F]/85"
                            >
                              <Check className="w-4 h-4 text-[#B99A60] shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-5 border-t border-[#EAE3D6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <span className="font-cormorant italic text-xl text-[#B99A60]">
                        Contact Us for Packages.
                      </span>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          href={`/contact?event=${encodeURIComponent(
                            service.title === "Birthday Functions"
                              ? "Birthday Function"
                              : service.title
                          )}#booking-form`}
                          className="px-6 py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.2em] uppercase text-center hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
                        >
                          Enquire Now
                        </Link>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#B99A60] text-[#29251F] text-[11px] tracking-[0.2em] uppercase hover:bg-[#FAF8F2] transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 text-[#B99A60]" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </EditorialReveal>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
