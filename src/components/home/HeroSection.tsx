"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";
import { HeroScene3D, type HeroShowcasePhoto } from "./HeroScene3D";

interface HeroSectionProps {
  tagline: string;
  featuredPhotos?: HeroShowcasePhoto[];
}

export function HeroSection({
  tagline,
  featuredPhotos = [],
}: HeroSectionProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const scrollY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.13]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.12]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothPY = useSpring(pointerY, { stiffness: 120, damping: 24 });

  const bgShiftX = useTransform(smoothPX, [-0.5, 0.5], [16, -16]);
  const bgShiftY = useTransform(smoothPY, [-0.5, 0.5], [12, -12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[100svh] w-full flex items-center overflow-hidden bg-[#29251F]"
    >
      {/* Full-Bleed Indian Wedding Photograph with Cinematic Zoom + Mouse 3D Parallax */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : {
                y: scrollY,
                scale: scrollScale,
                x: bgShiftX,
                translateY: bgShiftY,
              }
        }
        initial={shouldReduceMotion ? false : { scale: 1.12 }}
        animate={{ scale: 1.03 }}
        transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-[-2.5%] w-[105%] h-[105%] will-change-transform"
      >
        <img
          src={EDITORIAL_IMAGERY.heroBackdrop}
          alt="Luxury South Indian Wedding Ceremony by Lakshmi Photography in Davangere"
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Atmospheric Film Lighting Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#29251F]/84 via-[#29251F]/46 to-[#29251F]/32" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#29251F]/80 via-transparent to-[#29251F]/45" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_74%_44%,rgba(230,201,139,0.22),transparent_56%)]"
      />

      {/* Interactive React Three Fiber 3D Floating Framed Artworks + Gold Light Motes */}
      <HeroScene3D
        photos={featuredPhotos}
        onSelectFrame={() => router.push("/gallery")}
      />

      {/* Champagne-Gold Architectural Frame Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-6 lg:inset-10 border border-[#B99A60]/25 z-[6]"
      >
        <span className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t border-l border-[#E6C98B]" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t border-r border-[#E6C98B]" />
        <span className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b border-l border-[#E6C98B]" />
        <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b border-r border-[#E6C98B]" />
      </div>

      {/* Main Full-Width Editorial Hero Stage */}
      <motion.div
        style={shouldReduceMotion ? undefined : { opacity: contentOpacity }}
        className="relative z-10 w-full max-w-[1600px] mx-auto px-5 sm:px-10 lg:px-16 pt-28 pb-20"
      >
        <div className="max-w-3xl lg:max-w-[54%] space-y-6">
          {/* Animated Brand Crest Reveal */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-4 px-4 py-2.5 border border-[#B99A60]/55 bg-[#29251F]/55 backdrop-blur-md"
          >
            <Logo variant="light" href="" />
            <span className="hidden sm:inline-block h-6 w-[1px] bg-[#B99A60]/45" />
            <span className="hidden sm:inline-block text-[10px] tracking-[0.26em] uppercase text-[#E6C98B]">
              {tagline}
            </span>
          </motion.div>

          {/* Commanding Large Display Headline */}
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="font-playfair text-5xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] 2xl:text-[5.75rem] text-[#FAF8F2] font-normal tracking-tight leading-[1.03] drop-shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          >
            Where Every Moment Becomes Forever
          </motion.h1>

          <motion.div
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="w-24 h-[1px] bg-[#E6C98B] origin-left"
          />

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="font-cormorant italic text-2xl sm:text-3xl lg:text-4xl text-[#EAE3D6] leading-snug drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] max-w-2xl"
          >
            Capturing the emotions, traditions and unforgettable stories behind
            every celebration.
          </motion.p>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-xs sm:text-sm tracking-[0.2em] uppercase text-[#E6C98B]"
          >
            Wedding &amp; Event Photography &bull; Davangere, Karnataka
          </motion.p>

          {/* Prominent Animated CTAs */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
          >
            <Link
              href="/gallery"
              className="group inline-flex items-center justify-center gap-3 px-9 py-4 bg-[#FAF8F2] text-[#29251F] text-xs tracking-[0.24em] uppercase font-medium hover:bg-[#B99A60] transition-all duration-300 shadow-[0_18px_40px_rgba(0,0,0,0.32)]"
            >
              <span>EXPLORE OUR STORIES</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="#booking-experience"
              className="inline-flex items-center justify-center px-9 py-4 border border-[#FAF8F2]/80 bg-[#29251F]/40 backdrop-blur-md text-[#FAF8F2] text-xs tracking-[0.24em] uppercase font-medium hover:bg-[#B99A60] hover:border-[#B99A60] hover:text-[#29251F] transition-colors duration-300"
            >
              BOOK YOUR EVENT
            </Link>
          </motion.div>

          {/* Mobile Layered Accent Photos (<lg where 3D Canvas is deferred) */}
          <div className="grid grid-cols-3 gap-2.5 pt-3 lg:hidden max-w-md">
            <Link
              href="/gallery"
              className="bg-[#FAF8F2]/92 p-1 border border-[#B99A60]/60 shadow-lg"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={featuredPhotos[0]?.imageUrl || EDITORIAL_IMAGERY.heroFrameBride}
                  alt={featuredPhotos[0]?.title || "Bridal Portrait"}
                  className="w-full h-full object-cover"
                />
              </div>
            </Link>
            <Link
              href="/gallery"
              className="bg-[#FAF8F2]/92 p-1 border border-[#B99A60]/60 shadow-lg translate-y-2"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={featuredPhotos[1]?.imageUrl || EDITORIAL_IMAGERY.heroFrameWedding}
                  alt={featuredPhotos[1]?.title || "Wedding Couple"}
                  className="w-full h-full object-cover"
                />
              </div>
            </Link>
            <Link
              href="/gallery"
              className="bg-[#FAF8F2]/92 p-1 border border-[#B99A60]/60 shadow-lg"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={featuredPhotos[2]?.imageUrl || EDITORIAL_IMAGERY.heroFrameEngagement}
                  alt={featuredPhotos[2]?.title || "Engagement Hands"}
                  className="w-full h-full object-cover"
                />
              </div>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <a
        href="#brand-intro"
        aria-label="Scroll to introduction"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-[#FAF8F2]/85 hover:text-[#E6C98B] transition-colors"
      >
        <span className="text-[10px] tracking-[0.32em] uppercase">Scroll</span>
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </a>
    </section>
  );
}
