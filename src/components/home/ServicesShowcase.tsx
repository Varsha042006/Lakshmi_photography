"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import type { ServiceItem } from "@/types";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SmoothVideoPlayer } from "@/components/ui/SmoothVideoPlayer";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  EDITORIAL_IMAGERY,
  SERVICE_ACCENT_IMAGES,
  isVideoUrl,
} from "@/lib/imagery";

interface ServicesShowcaseProps {
  services: ServiceItem[];
  whatsappNumber: string;
}

const DISPLAY_TITLES: Record<string, string> = {
  "wedding-full-package": "Wedding Photography",
  engagement: "Engagement Photography",
  "naming-ceremony": "Naming Ceremony",
  "house-opening-ceremony": "Housewarming",
  "birthday-functions": "Birthday Celebrations",
  "all-types-of-functions": "Other Special Functions",
  "candid-photography": "Candid Photography",
  "wedding-videography": "Wedding Videography",
  "pre-wedding-shoot": "Pre-Wedding Shoot",
};

export function ServicesShowcase({
  services,
  whatsappNumber,
}: ServicesShowcaseProps) {
  return (
    <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-14 bg-[#FAF8F2]">
      <div className="max-w-[1600px] mx-auto">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] tracking-[0.32em] uppercase text-[#B99A60]">
              Bespoke Coverage
            </p>
            <h2 className="font-playfair text-4xl sm:text-5xl lg:text-6xl text-[#29251F] font-normal">
              Signature Photography Services
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#817363] max-w-md">
            Floating 3D photographic compositions curated for every sacred
            ritual, portrait session, and joyful family celebration.
          </p>
        </EditorialReveal>

        <div className="space-y-20 lg:space-y-28">
          {services.map((service, index) => {
            const displayTitle = DISPLAY_TITLES[service.slug] || service.title;
            const num = String(index + 1).padStart(2, "0");
            const secondaryImg =
              SERVICE_ACCENT_IMAGES[service.slug] ||
              EDITORIAL_IMAGERY.heroBackdrop;
            const layoutVariant = index % 3; // 3 distinct alternating layouts

            // Dedicated full-width stacked showcase for Wedding Videography
            if (isVideoUrl(service.imageUrl)) {
              return (
                <div key={service.id} className="space-y-8 lg:space-y-10">
                  <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div className="space-y-4 max-w-2xl">
                      <div className="flex items-center gap-4">
                        <span className="font-cormorant italic text-3xl text-[#B99A60]">
                          {num}
                        </span>
                        <span className="h-[1px] w-14 bg-[#B99A60]/70" />
                        <span className="text-[10px] tracking-[0.26em] uppercase text-[#817363]">
                          {service.title}
                        </span>
                      </div>

                      <h3 className="font-playfair text-3xl sm:text-4xl lg:text-5xl text-[#29251F] font-normal leading-tight">
                        {displayTitle}
                      </h3>

                      <p className="text-base text-[#817363] leading-relaxed">
                        {service.description}
                      </p>

                      {service.features.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {service.features.slice(0, 4).map((feat) => (
                            <span
                              key={feat}
                              className="px-3 py-1.5 bg-white border border-[#EAE3D6] text-xs text-[#29251F]/80"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                      <Link
                        href={`/services#${service.slug}`}
                        className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.22em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
                      >
                        Explore Service <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <a
                        href={buildWhatsAppUrl({
                          whatsappNumber,
                          eventType: service.title,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1 hover:text-[#B99A60] transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#B99A60]" />
                        Contact Us for Packages
                      </a>
                    </div>
                  </EditorialReveal>

                  <div className="w-full bg-white p-3 sm:p-4 border border-[#B99A60]/45 shadow-[0_30px_70px_rgba(41,37,31,0.13)]">
                    <div className="w-full aspect-[16/9] max-h-[680px] overflow-hidden bg-[#29251F]">
                      <SmoothVideoPlayer
                        src={service.imageUrl}
                        fit="cover"
                        objectPosition="50% 25%"
                        label={`${displayTitle} highlight film`}
                      />
                    </div>
                  </div>
                </div>
              );
            }

            if (layoutVariant === 2) {
              // Variant C: Dramatic Wide Cinema Panel + Floating Secondary Inset
              return (
                <div
                  key={service.id}
                  className="bg-white border border-[#B99A60]/30 p-5 sm:p-8 lg:p-12 shadow-[0_28px_70px_rgba(41,37,31,0.08)]"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    <EditorialReveal className="lg:col-span-5 space-y-5">
                      <div className="flex items-center gap-4">
                        <span className="font-cormorant italic text-3xl text-[#B99A60]">
                          {num}
                        </span>
                        <span className="h-[1px] w-14 bg-[#B99A60]/70" />
                        <span className="text-[10px] tracking-[0.26em] uppercase text-[#817363]">
                          {service.title}
                        </span>
                      </div>
                      <h3 className="font-playfair text-3xl sm:text-4xl lg:text-5xl text-[#29251F] font-normal leading-tight">
                        {displayTitle}
                      </h3>
                      <p className="text-base text-[#817363] leading-relaxed">
                        {service.description}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-5">
                        <Link
                          href={`/services#${service.slug}`}
                          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.22em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
                        >
                          Explore Service <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <a
                          href={buildWhatsAppUrl({
                            whatsappNumber,
                            eventType: service.title,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1 hover:text-[#B99A60]"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#B99A60]" />
                          Contact Us for Packages
                        </a>
                      </div>
                    </EditorialReveal>

                    <div className="lg:col-span-7 relative">
                      <DepthCard3D baseRotateDeg={0.8} intensity={7} className="group">
                        <div className="block bg-[#FAF8F2] p-3 border border-[#B99A60]/45 shadow-[0_26px_60px_rgba(41,37,31,0.14)]">
                          {service.slug === "pre-wedding-shoot" &&
                          SERVICE_ACCENT_IMAGES[service.slug] ? (
                            <div className="grid grid-cols-2 gap-3">
                              <Link
                                href={`/services#${service.slug}`}
                                className="aspect-[4/5] overflow-hidden bg-[#EAE3D6] block"
                              >
                                <img
                                  src={service.imageUrl}
                                  alt={`${displayTitle} — Heritage Temple Session`}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              </Link>
                              <Link
                                href={`/services#${service.slug}`}
                                className="aspect-[4/5] overflow-hidden bg-[#EAE3D6] block"
                              >
                                <img
                                  src={SERVICE_ACCENT_IMAGES[service.slug]}
                                  alt={`${displayTitle} — Veranda Couple Stroll`}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              </Link>
                            </div>
                          ) : (
                            <div className="aspect-[16/10] overflow-hidden bg-[#EAE3D6]">
                              <Link href={`/services#${service.slug}`} className="block w-full h-full">
                                <img
                                  src={service.imageUrl}
                                  alt={`${displayTitle} — Lakshmi Photography`}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              </Link>
                            </div>
                          )}
                        </div>
                      </DepthCard3D>
                    </div>
                  </div>
                </div>
              );
            }

            const isEven = layoutVariant === 0;

            return (
              <div
                key={service.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Overlapping Dual-Frame 3D Composition */}
                <div
                  className={`lg:col-span-7 relative ${
                    isEven ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="w-[88%] sm:w-[82%]">
                    <DepthCard3D
                      baseRotateDeg={isEven ? -1.2 : 1.2}
                      intensity={8}
                      className="group"
                    >
                      <div className="block bg-white p-3 sm:p-4 border border-[#B99A60]/45 shadow-[0_30px_70px_rgba(41,37,31,0.13)]">
                        <div className="aspect-[16/11] overflow-hidden bg-[#EAE3D6]">
                          <Link href={`/services#${service.slug}`} className="block w-full h-full">
                            <img
                              src={service.imageUrl}
                              alt={`${displayTitle} — Lakshmi Photography Davangere`}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </Link>
                        </div>
                      </div>
                    </DepthCard3D>
                  </div>

                  {/* Overlapping Floating Secondary Accent Frame */}
                  <div
                    className={`hidden sm:block absolute -bottom-6 ${
                      isEven ? "right-0" : "left-0"
                    } w-[38%] z-10`}
                  >
                    <DepthCard3D
                      baseRotateDeg={isEven ? 2.4 : -2.4}
                      intensity={10}
                      className="group"
                    >
                      <div className="bg-[#FAF8F2] p-2 border border-[#B99A60]/65 shadow-[0_26px_60px_rgba(41,37,31,0.2)]">
                        <div className="aspect-[4/3] overflow-hidden bg-[#EAE3D6]">
                          <img
                            src={secondaryImg}
                            alt={`${displayTitle} highlight moment`}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                      </div>
                    </DepthCard3D>
                  </div>
                </div>

                {/* Editorial Details */}
                <EditorialReveal
                  delay={0.08}
                  className={`lg:col-span-5 space-y-5 ${
                    isEven ? "lg:order-2 lg:pl-4" : "lg:order-1 lg:pr-4"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-cormorant italic text-3xl text-[#B99A60]">
                      {num}
                    </span>
                    <span className="h-[1px] w-14 bg-[#B99A60]/70" />
                    <span className="text-[10px] tracking-[0.26em] uppercase text-[#817363]">
                      {service.title}
                    </span>
                  </div>

                  <h3 className="font-playfair text-3xl sm:text-4xl lg:text-5xl text-[#29251F] font-normal leading-tight">
                    {displayTitle}
                  </h3>

                  <p className="text-base text-[#817363] leading-relaxed">
                    {service.description}
                  </p>

                  {service.features.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {service.features.slice(0, 4).map((feat) => (
                        <span
                          key={feat}
                          className="px-3 py-1.5 bg-white border border-[#EAE3D6] text-xs text-[#29251F]/80"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-4 flex flex-wrap items-center gap-5">
                    <Link
                      href={`/services#${service.slug}`}
                      className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.22em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
                    >
                      Explore Service <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <a
                      href={buildWhatsAppUrl({
                        whatsappNumber,
                        eventType: service.title,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1 hover:text-[#B99A60] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#B99A60]" />
                      Contact Us for Packages
                    </a>
                  </div>
                </EditorialReveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
