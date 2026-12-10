"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialTextReveal } from "@/components/ui/EditorialReveal";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";

interface AboutStorySectionProps {
  aboutStory: string;
  location: string;
}

export function AboutStorySection({
  aboutStory,
  location,
}: AboutStorySectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const frame1Y = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const frame2Y = useTransform(scrollYProgress, [0, 1], [-30, 34]);
  const frame3Y = useTransform(scrollYProgress, [0, 1], [36, -30]);
  const frame4Y = useTransform(scrollYProgress, [0, 1], [-18, 22]);

  return (
    <section
      ref={containerRef}
      className="py-20 sm:py-24 px-5 sm:px-8 lg:px-14 bg-[#EAE3D6]/55 border-y border-[#B99A60]/25 overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* 4 Overlapping Floating Photographs at Distinct Z-Depths (7 Columns) */}
        <div className="lg:col-span-7 relative min-h-[500px] sm:min-h-[600px] flex items-center justify-center">
          {/* Center Studio Heritage Portrait */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: frame1Y }}
            className="w-[64%] sm:w-[50%] z-20"
          >
            <DepthCard3D baseRotateDeg={-1.4} intensity={8} className="group">
              <div className="bg-white p-3 border border-[#B99A60]/50 shadow-[0_30px_70px_rgba(41,37,31,0.18)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.aboutHomeCenter}
                    alt="Lakshmi Photography Storytelling Craft in Davangere"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* Top Left Mandap Couple */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: frame2Y }}
            className="absolute left-0 sm:left-2 top-0 sm:top-4 w-[44%] sm:w-[34%] z-10"
          >
            <DepthCard3D baseRotateDeg={-2.5} intensity={9} className="group">
              <div className="bg-[#FAF8F2] p-2 border border-[#B99A60]/45 shadow-[0_24px_55px_rgba(41,37,31,0.15)]">
                <div className="aspect-[4/3] overflow-hidden bg-[#29251F]">
                  <img
                    src={EDITORIAL_IMAGERY.aboutHomeTopLeft}
                    alt="Indian Wedding Couple Beneath Floral Mandap"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* Top Right Temple Gold Bride */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: frame3Y }}
            className="absolute right-0 sm:right-2 top-4 sm:top-8 w-[38%] sm:w-[30%] z-30"
          >
            <DepthCard3D baseRotateDeg={2.4} intensity={10} className="group">
              <div className="bg-white p-2 border border-[#B99A60]/60 shadow-[0_28px_65px_rgba(41,37,31,0.2)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.aboutHomeTopRight}
                    alt="Indian Bride in Traditional Maang Tikka & Sari"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* Bottom Left Family Gathering */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: frame4Y }}
            className="absolute left-2 sm:left-8 bottom-0 sm:bottom-4 w-[44%] sm:w-[34%] z-30"
          >
            <DepthCard3D baseRotateDeg={1.8} intensity={9} className="group">
              <div className="bg-[#FAF8F2] p-2 border border-[#B99A60]/60 shadow-[0_28px_65px_rgba(41,37,31,0.2)]">
                <div className="aspect-[16/10] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.aboutHomeBottomLeft}
                    alt="Warm Indian Family Gathering"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="pt-1.5 text-[9px] tracking-[0.2em] uppercase text-[#B99A60] text-center">
                  {location}
                </p>
              </div>
            </DepthCard3D>
          </motion.div>
        </div>

        {/* Editorial Storytelling Copy (5 Columns) */}
        <div className="lg:col-span-5 space-y-6">
          <EditorialTextReveal>
            <p className="text-[11px] tracking-[0.32em] uppercase text-[#B99A60]">
              Our Philosophy &amp; Craft
            </p>
          </EditorialTextReveal>

          <EditorialTextReveal delay={0.08}>
            <h2 className="font-playfair text-4xl sm:text-5xl lg:text-6xl text-[#29251F] font-normal leading-[1.06]">
              Behind Every{" "}
              <span className="font-cormorant italic text-[#B99A60] font-normal">
                Beautiful Memory.
              </span>
            </h2>
          </EditorialTextReveal>

          <div className="w-20 h-[1px] bg-[#B99A60]" />

          <EditorialTextReveal delay={0.14}>
            <p className="text-base sm:text-lg text-[#29251F]/85 leading-relaxed">
              {aboutStory}
            </p>
          </EditorialTextReveal>

          <EditorialTextReveal delay={0.2}>
            <p className="text-base text-[#817363] leading-relaxed">
              Serving families across {location}, we approach weddings,
              engagements, naming ceremonies, housewarmings, and milestone
              gatherings with quiet patience—allowing real emotion, laughter,
              and sacred traditions to unfold naturally.
            </p>
          </EditorialTextReveal>

          <EditorialTextReveal delay={0.25}>
            <div className="pt-3">
              <Link
                href="/about"
                className="inline-block px-9 py-4 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.24em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                Discover Our Story
              </Link>
            </div>
          </EditorialTextReveal>
        </div>
      </div>
    </section>
  );
}
