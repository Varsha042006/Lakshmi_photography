"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialTextReveal } from "@/components/ui/EditorialReveal";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";

export function IntroStorySection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Independent scroll parallax velocities per Z-layer
  const centerY = useTransform(scrollYProgress, [0, 1], [24, -28]);
  const topLeftY = useTransform(scrollYProgress, [0, 1], [50, -45]);
  const topRightY = useTransform(scrollYProgress, [0, 1], [-36, 40]);
  const bottomLeftY = useTransform(scrollYProgress, [0, 1], [-22, 34]);
  const bottomRightY = useTransform(scrollYProgress, [0, 1], [40, -35]);

  // Subtle mouse-responsive depth shift on the whole collage
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 100, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 100, damping: 24 });

  const shiftNearX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const shiftNearY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const shiftFarX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const shiftFarY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      id="brand-intro"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        mouseX.set(0);
        mouseY.set(0);
      }}
      className="relative py-20 sm:py-24 lg:py-28 px-5 sm:px-8 lg:px-14 bg-[#FAF8F2] overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Editorial Narrative (4 Columns) */}
        <div className="lg:col-span-4 space-y-6 relative z-20">
          <EditorialTextReveal>
            <p className="text-[11px] tracking-[0.32em] uppercase text-[#B99A60]">
              Lakshmi Photography &bull; Davangere
            </p>
          </EditorialTextReveal>

          <EditorialTextReveal delay={0.08}>
            <h2 className="font-playfair text-4xl sm:text-5xl lg:text-6xl text-[#29251F] font-normal leading-[1.06] tracking-tight">
              Every Frame{" "}
              <span className="font-cormorant italic text-[#B99A60] font-normal block">
                Tells a Story.
              </span>
            </h2>
          </EditorialTextReveal>

          <div className="w-24 h-[1px] bg-[#B99A60]" />

          <EditorialTextReveal delay={0.14}>
            <p className="font-cormorant text-2xl sm:text-3xl text-[#29251F]/90 leading-snug">
              We capture the emotions, traditions and beautiful moments that
              make your celebrations unforgettable.
            </p>
          </EditorialTextReveal>

          <EditorialTextReveal delay={0.2}>
            <p className="text-base text-[#817363] leading-relaxed">
              Every photograph floats in its own quiet stillness—crafted with
              warmth, natural golden-hour tones, and deep respect for your
              family&apos;s cherished rituals.
            </p>
          </EditorialTextReveal>

          <EditorialTextReveal delay={0.24}>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2.5 text-xs tracking-[0.24em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1.5 hover:text-[#B99A60] transition-colors pt-2"
            >
              <span>Enter the 3D Exhibition</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </EditorialTextReveal>
        </div>

        {/* Right 5-Photo Multi-Depth Floating Collage (8 Columns) */}
        <div className="lg:col-span-8 relative min-h-[540px] sm:min-h-[640px] lg:min-h-[680px] flex items-center justify-center">
          {/* 1. Large Central Bride Portrait */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: centerY, x: shiftNearX, translateY: shiftNearY }
            }
            className="relative z-20 w-[64%] sm:w-[46%] lg:w-[44%]"
          >
            <DepthCard3D baseRotateDeg={-1.2} intensity={9} className="group">
              <div className="bg-white p-2.5 sm:p-3.5 border border-[#B99A60]/55 shadow-[0_34px_75px_rgba(41,37,31,0.2)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.introCenterBride}
                    alt="South Indian Bride Portrait in Red and Gold"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="pt-2.5 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase text-[#29251F]">
                  <span>Bridal Portrait</span>
                  <span className="text-[#B99A60]">01</span>
                </div>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* 2. Top Left Wedding Couple Portrait */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: topLeftY, x: shiftFarX, translateY: shiftFarY }
            }
            className="absolute left-0 sm:left-2 top-0 sm:top-4 z-10 w-[44%] sm:w-[34%]"
          >
            <DepthCard3D baseRotateDeg={-3} intensity={8} className="group">
              <div className="bg-[#FAF8F2] p-2 border border-[#B99A60]/45 shadow-[0_24px_55px_rgba(41,37,31,0.16)]">
                <div className="aspect-[4/3] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.introTopLeftCouple}
                    alt="Indian Wedding Couple Portrait"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="pt-1.5 text-[9px] tracking-[0.2em] uppercase text-[#817363]">
                  Couple Portrait
                </p>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* 3. Top Right Wedding Couple Celebration Photograph */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: topRightY, x: shiftFarX, translateY: shiftFarY }
            }
            className="absolute right-0 sm:right-2 top-2 sm:top-6 z-10 w-[40%] sm:w-[30%]"
          >
            <DepthCard3D baseRotateDeg={2.8} intensity={9} className="group">
              <div className="bg-white p-2 border border-[#B99A60]/45 shadow-[0_26px_55px_rgba(41,37,31,0.16)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.introTopRightCouple}
                    alt="South Indian Wedding Couple with Garlands and Petals"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="pt-1.5 text-[9px] tracking-[0.2em] uppercase text-[#817363]">
                  Sacred Garlands
                </p>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* 4. Bottom Left Wedding Ritual Photograph */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: bottomLeftY, x: shiftNearX, translateY: shiftNearY }
            }
            className="absolute left-1 sm:left-4 bottom-2 sm:bottom-6 z-30 w-[45%] sm:w-[33%]"
          >
            <DepthCard3D baseRotateDeg={2.2} intensity={10} className="group">
              <div className="bg-white p-2 border border-[#B99A60]/60 shadow-[0_28px_65px_rgba(41,37,31,0.2)]">
                <div className="aspect-[16/10] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.introBottomLeftRitual}
                    alt="Sacred Indian Wedding Ritual"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="pt-1.5 text-[9px] tracking-[0.2em] uppercase text-[#29251F]">
                  Sacred Vows
                </p>
              </div>
            </DepthCard3D>
          </motion.div>

          {/* 5. Bottom Right Decorative Detail Photograph */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { y: bottomRightY, x: shiftNearX, translateY: shiftNearY }
            }
            className="absolute right-1 sm:right-6 bottom-0 sm:bottom-4 z-30 w-[38%] sm:w-[27%]"
          >
            <DepthCard3D baseRotateDeg={-2.5} intensity={11} className="group">
              <div className="bg-[#FAF8F2] p-2 border border-[#B99A60]/60 shadow-[0_28px_65px_rgba(41,37,31,0.22)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                  <img
                    src={EDITORIAL_IMAGERY.introBottomRightDetail}
                    alt="Wedding Celebration with Friends and Family"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="pt-1.5 text-[9px] tracking-[0.2em] uppercase text-[#B99A60]">
                  Joyful Moments
                </p>
              </div>
            </DepthCard3D>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
