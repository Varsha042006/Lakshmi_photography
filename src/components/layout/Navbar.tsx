"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, User } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CUSTOM_PIN_IMAGES } from "@/lib/imagery";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Gallery", href: "/gallery" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
];

interface NavbarProps {
  transparentHero?: boolean;
  whatsappNumber?: string;
}

export function Navbar({
  transparentHero = false,
  whatsappNumber = "919945940956",
}: NavbarProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const mobileOpen = openOnPath === pathname;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const overDarkHero = transparentHero && !scrolled && !mobileOpen;

  return (
    <>
      <header className="fixed top-3 sm:top-4 inset-x-0 z-40 px-3 sm:px-6 lg:px-10 pointer-events-none">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-auto max-w-[1440px] mx-auto rounded-full px-4 sm:px-6 lg:px-7 py-2 sm:py-2.5 flex items-center justify-between gap-4 transition-all duration-500 backdrop-blur-2xl ${
            overDarkHero
              ? "bg-[#1B1813]/58 border border-[#E6C98B]/30 shadow-[0_14px_40px_rgba(0,0,0,0.28)]"
              : "bg-[#FAF8F2]/92 border border-[#B99A60]/30 shadow-[0_10px_36px_rgba(41,37,31,0.08)]"
          }`}
        >
          {/* Left: Studio Emblem & Wordmark */}
          <div className="shrink-0 pl-1">
            <div className="hidden sm:block">
              <Logo variant={overDarkHero ? "light" : "dark"} />
            </div>
            <div className="sm:hidden">
              <Logo variant={overDarkHero ? "light" : "compact"} />
            </div>
          </div>

          {/* Center: Clean Editorial Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-8"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-[11px] tracking-[0.22em] uppercase font-medium transition-colors duration-300 py-1.5 ${
                    overDarkHero
                      ? active
                        ? "text-[#E6C98B]"
                        : "text-[#FAF8F2]/88 hover:text-[#E6C98B]"
                      : active
                      ? "text-[#B99A60]"
                      : "text-[#29251F]/80 hover:text-[#B99A60]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="lp-nav-indicator"
                      transition={{ type: "spring", stiffness: 320, damping: 30 }}
                      className="absolute bottom-0 inset-x-1 h-[1.5px] rounded-full bg-[#B99A60]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Pill CTA + Photographer Profile */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              href="/contact#booking-form"
              className={`px-5 py-2 rounded-full text-[11px] tracking-[0.2em] uppercase font-medium border transition-all duration-300 ${
                overDarkHero
                  ? "border-[#E6C98B]/65 bg-[#E6C98B]/15 text-[#FAF8F2] hover:bg-[#B99A60] hover:border-[#B99A60] hover:text-[#29251F]"
                  : "border-[#29251F] bg-[#29251F] text-[#FAF8F2] hover:bg-[#B99A60] hover:border-[#B99A60] hover:text-[#29251F]"
              }`}
            >
              Book Now
            </Link>

            <Link
              href="/about#photographer-profile"
              aria-label="Photographer Profile — ArunKumar N"
              title="ArunKumar N — Photographer Profile"
              className={`group relative w-9 h-9 rounded-full p-[2px] border transition-all duration-300 shrink-0 ${
                overDarkHero
                  ? "border-[#E6C98B]/70 bg-[#29251F]/60 hover:border-[#FAF8F2]"
                  : "border-[#B99A60]/70 bg-white hover:border-[#29251F]"
              }`}
            >
              <span className="block w-full h-full rounded-full overflow-hidden bg-[#EAE3D6]">
                <img
                  src={CUSTOM_PIN_IMAGES.photographerPortrait}
                  alt="ArunKumar N"
                  className="w-full h-full object-cover object-top scale-110 transition-transform duration-300 group-hover:scale-125"
                />
              </span>
            </Link>
          </div>

          {/* Mobile Controls + Animated Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/about#photographer-profile"
              aria-label="Photographer Profile — ArunKumar N"
              title="ArunKumar N — Photographer Profile"
              className={`w-8 h-8 rounded-full p-[1.5px] border shrink-0 ${
                overDarkHero
                  ? "border-[#E6C98B]/75 bg-[#29251F]/60"
                  : "border-[#B99A60]/75 bg-white"
              }`}
            >
              <span className="block w-full h-full rounded-full overflow-hidden bg-[#EAE3D6]">
                <img
                  src={CUSTOM_PIN_IMAGES.photographerPortrait}
                  alt="ArunKumar N"
                  className="w-full h-full object-cover object-top scale-110"
                />
              </span>
            </Link>

            <Link
              href="/contact#booking-form"
              className={`px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.18em] uppercase font-medium border transition-colors ${
                overDarkHero
                  ? "border-[#E6C98B]/70 bg-[#E6C98B]/15 text-[#FAF8F2]"
                  : "border-[#29251F] bg-[#29251F] text-[#FAF8F2]"
              }`}
            >
              Book Now
            </Link>

            <button
              type="button"
              onClick={() =>
                setOpenOnPath((prev) => (prev === pathname ? null : pathname))
              }
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              className={`w-9 h-9 rounded-full flex flex-col items-center justify-center gap-1.5 transition-colors ${
                overDarkHero
                  ? "text-[#FAF8F2] hover:bg-white/10"
                  : "text-[#29251F] hover:bg-[#29251F]/5"
              }`}
            >
              <motion.span
                animate={
                  mobileOpen ? { rotate: 45, y: 4.5 } : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.25 }}
                className="w-4 h-[1.5px] bg-current block origin-center"
              />
              <motion.span
                animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="w-4 h-[1.5px] bg-current block"
              />
              <motion.span
                animate={
                  mobileOpen ? { rotate: -45, y: -4.5 } : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.25 }}
                className="w-4 h-[1.5px] bg-current block origin-center"
              />
            </button>
          </div>
        </motion.div>
      </header>

      {/* Animated Mobile Fullscreen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-30 bg-[#FAF8F2]/96 backdrop-blur-2xl pt-28 pb-10 px-6 flex flex-col justify-between lg:hidden overflow-y-auto"
          >
            <nav
              className="flex flex-col divide-y divide-[#EAE3D6]"
              aria-label="Mobile Navigation"
            >
              {NAV_LINKS.map((item, idx) => {
                const active = pathname === item.href;
                return (
                  <motion.div
                    key={item.href}
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, x: -16 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * idx, duration: 0.35 }}
                  >
                    <Link
                      href={item.href}
                      className={`block py-4 font-playfair text-2xl tracking-wide transition-colors ${
                        active ? "text-[#B99A60]" : "text-[#29251F]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="pt-8 space-y-3 border-t border-[#B99A60]/30">
              <Link
                href="/about#photographer-profile"
                className="flex items-center justify-center gap-2.5 w-full py-3 rounded-full border border-[#EAE3D6] bg-white text-[#29251F] text-xs tracking-[0.18em] uppercase font-medium"
              >
                <User className="w-4 h-4 text-[#B99A60]" />
                Photographer Profile &bull; ArunKumar N
              </Link>
              <Link
                href="/contact#booking-form"
                className="block w-full text-center py-3.5 rounded-full bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.22em] uppercase font-medium"
              >
                Book Your Event
              </Link>
              <a
                href={buildWhatsAppUrl({ whatsappNumber })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-full border border-[#B99A60] text-[#29251F] text-xs tracking-[0.2em] uppercase font-medium"
              >
                <MessageCircle className="w-4 h-4 text-[#B99A60]" />
                Chat on WhatsApp
              </a>
              <p className="text-center text-xs text-[#817363] pt-2">
                Honda Circle, Davalpete, Davanagere &bull; +91 9945940956
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
