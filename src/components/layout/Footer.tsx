import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import type { SiteSettings } from "@/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface FooterProps {
  settings?: Partial<SiteSettings> | null;
}

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "3D Gallery", href: "/gallery" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact & Book", href: "/contact" },
];

const SERVICE_LINKS = [
  { title: "Wedding Photography", slug: "wedding-full-package" },
  { title: "Engagement Photography", slug: "engagement" },
  { title: "Naming Ceremony", slug: "naming-ceremony" },
  { title: "Housewarming Ceremony", slug: "house-opening-ceremony" },
  { title: "Birthday Celebrations", slug: "birthday-functions" },
  { title: "Candid Photography", slug: "candid-photography" },
  { title: "Wedding Videography", slug: "wedding-videography" },
  { title: "Pre-Wedding Shoot", slug: "pre-wedding-shoot" },
  { title: "Other Special Functions", slug: "all-types-of-functions" },
];

function isConfiguredSocialUrl(url?: string): url is string {
  if (!url) return false;
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!trimmed) return false;
  const genericRoots = [
    "https://instagram.com",
    "https://www.instagram.com",
    "https://facebook.com",
    "https://www.facebook.com",
    "https://youtube.com",
    "https://www.youtube.com",
  ];
  return !genericRoots.includes(trimmed.toLowerCase());
}

export function Footer({ settings }: FooterProps) {
  const phone = settings?.phone || "9945940956";
  const whatsapp = settings?.whatsapp || "919945940956";
  const email = settings?.email || "kumararun6643@gmail.com";
  const location = settings?.location || "Honda Circle, Davalpete, Davanagere, Karnataka";
  const tagline = settings?.tagline || "Capturing Moments. Creating Memories.";
  const social = settings?.socialLinks || {};

  const hasSocialLinks =
    isConfiguredSocialUrl(social.instagram) ||
    isConfiguredSocialUrl(social.facebook) ||
    isConfiguredSocialUrl(social.youtube);

  return (
    <footer className="bg-[#29251F] text-[#EAE3D6] border-t border-[#B99A60]/40 relative overflow-hidden">
      {/* Decorative champagne top hairline */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#B99A60]/60 to-transparent" />

      <div className="max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 py-16 lg:py-20">
        <EditorialReveal className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-5">
            <Logo variant="light" />
            <p className="font-cormorant italic text-xl text-[#E6C98B]">
              &ldquo;{tagline}&rdquo;
            </p>
            <p className="text-sm text-[#EAE3D6]/75 leading-relaxed">
              Luxury wedding and event photography studio preserving timeless
              celebrations across Davangere and Karnataka.
            </p>

            {hasSocialLinks && (
              <div className="flex items-center gap-3.5 pt-2">
                {isConfiguredSocialUrl(social.instagram) && (
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Lakshmi Photography on Instagram"
                    className="p-2.5 border border-[#B99A60]/35 text-[#EAE3D6] hover:border-[#B99A60] hover:text-[#B99A60] transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                )}
                {isConfiguredSocialUrl(social.facebook) && (
                  <a
                    href={social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Lakshmi Photography on Facebook"
                    className="p-2.5 border border-[#B99A60]/35 text-[#EAE3D6] hover:border-[#B99A60] hover:text-[#B99A60] transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                )}
                {isConfiguredSocialUrl(social.youtube) && (
                  <a
                    href={social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Lakshmi Photography on YouTube"
                    className="p-2.5 border border-[#B99A60]/35 text-[#EAE3D6] hover:border-[#B99A60] hover:text-[#B99A60] transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3v6z" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60] font-medium mb-6">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#EAE3D6]/80 hover:text-[#B99A60] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60] font-medium mb-6">
              Photography Services
            </h3>
            <ul className="space-y-3 text-sm">
              {SERVICE_LINKS.map((svc) => (
                <li key={svc.slug}>
                  <Link
                    href={`/services#${svc.slug}`}
                    className="text-[#EAE3D6]/80 hover:text-[#B99A60] transition-colors"
                  >
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60] font-medium mb-6">
              Studio Contact
            </h3>
            <ul className="space-y-4 text-sm text-[#EAE3D6]/85">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B99A60] shrink-0 mt-1" />
                <span>{location}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#B99A60] shrink-0" />
                <a
                  href={`tel:+91${phone.replace(/\D/g, "").slice(-10)}`}
                  className="hover:text-[#B99A60] transition-colors"
                >
                  +91 {phone.replace(/\D/g, "").slice(-10)}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#B99A60] shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-[#B99A60] transition-colors break-all"
                >
                  {email}
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <a
                href={buildWhatsAppUrl({ whatsappNumber: whatsapp })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#B99A60] text-[#E6C98B] text-[11px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        </EditorialReveal>

        <div className="gold-divider my-10 opacity-45" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EAE3D6]/60">
          <p>
            &copy; {new Date().getFullYear()} Lakshmi Photography, Davangere. All
            rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/admin/login"
              className="hover:text-[#B99A60] transition-colors"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
