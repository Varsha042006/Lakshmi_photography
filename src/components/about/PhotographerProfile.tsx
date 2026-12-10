import Link from "next/link";
import {
  Award,
  Camera,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Video,
} from "lucide-react";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { CUSTOM_PIN_IMAGES } from "@/lib/imagery";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface PhotographerProfileProps {
  whatsappNumber?: string;
  compact?: boolean;
}

const PROFILE_HIGHLIGHTS = [
  {
    icon: Award,
    label: "Experience",
    value: "25+ Years",
    detail: "Over two and a half decades documenting weddings and milestones",
  },
  {
    icon: Camera,
    label: "Photography & Videography",
    value: "Still & Cinema",
    detail: "Complete wedding, candid, portrait, and cinema-grade video coverage",
  },
  {
    icon: Sparkles,
    label: "Signature Approach",
    value: "Focused on Details",
    detail: "Attentive to sacred rituals, heirloom jewellery, light, and emotion",
  },
  {
    icon: MapPin,
    label: "Studio Address",
    value: "Honda Circle, Davalpete",
    detail: "Davanagere, Karnataka",
  },
];

export function PhotographerProfile({
  whatsappNumber = "919945940956",
  compact = false,
}: PhotographerProfileProps) {
  const cleanPhone = "9945940956";
  const email = "kumararun6643@gmail.com";
  const address = "Honda Circle, Davalpete, Davanagere";

  return (
    <section
      id="photographer-profile"
      className={`${
        compact ? "py-20 sm:py-24" : "py-20 sm:py-24"
      } px-5 sm:px-8 lg:px-14 bg-[#FAF8F2] border-t border-[#EAE3D6]`}
    >
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Framed Portrait Column */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-md relative">
            <DepthCard3D baseRotateDeg={-1} intensity={7} className="group">
              <div className="bg-white p-3 sm:p-4 border border-[#B99A60]/55 shadow-[0_30px_70px_rgba(41,37,31,0.14)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6] relative">
                  <img
                    src={CUSTOM_PIN_IMAGES.photographerPortrait}
                    alt="ArunKumar N — Founder, Lead Photographer & Videographer at Lakshmi Photography, Davanagere"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-[#29251F]/88 backdrop-blur-sm border border-[#B99A60]/50 px-4 py-2.5 flex items-center justify-between text-[#FAF8F2]">
                    <span className="text-[10px] tracking-[0.22em] uppercase text-[#E6C98B]">
                      Founder &amp; Principal Artist
                    </span>
                    <span className="font-cormorant italic text-base text-[#FAF8F2]">
                      25+ Years
                    </span>
                  </div>
                </div>

                <div className="pt-4 pb-1 px-1 flex items-center justify-between border-t border-[#EAE3D6] mt-3">
                  <div>
                    <p className="font-playfair text-xl text-[#29251F]">
                      ArunKumar N
                    </p>
                    <p className="text-[11px] tracking-[0.18em] uppercase text-[#817363]">
                      Photography &amp; Videography
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[#B99A60]">
                    <Camera className="w-4 h-4" />
                    <Video className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </DepthCard3D>
          </div>
        </div>

        {/* Editorial Biography & Credentials Column */}
        <EditorialReveal delay={0.08} className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60]">
              Meet the Photographer &amp; Videographer
            </p>
            <h2 className="font-playfair text-4xl sm:text-5xl text-[#29251F] font-normal leading-tight">
              ArunKumar N
            </h2>
            <p className="font-cormorant italic text-2xl sm:text-3xl text-[#B99A60]">
              Focused on Details &bull; More Than 25 Years of Craft
            </p>
          </div>

          <div className="w-20 h-[1px] bg-[#B99A60]" />

          <p className="text-base text-[#29251F]/85 leading-relaxed">
            With more than 25 years of dedicated experience in both photography
            and videography, ArunKumar N leads Lakshmi Photography from{" "}
            {address}. Across generations of weddings, engagements, naming
            ceremonies, housewarmings, and family celebrations, his work is
            guided by a quiet patience and an unwavering focus on details.
          </p>

          <p className="text-sm sm:text-base text-[#817363] leading-relaxed">
            From the subtle gleam of traditional temple gold and sacred ritual
            blessings to cinematic wedding films that preserve laughter and
            voices for decades, every still frame and video reel is composed
            with care, warmth, and respect for your family&apos;s story.
          </p>

          {/* Key Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {PROFILE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-white border border-[#EAE3D6] p-4 shadow-[0_12px_30px_rgba(41,37,31,0.04)] space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-[#B99A60]">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] tracking-[0.22em] uppercase text-[#817363]">
                      {item.label}
                    </span>
                  </div>
                  <p className="font-playfair text-lg text-[#29251F]">
                    {item.value}
                  </p>
                  <p className="text-xs text-[#817363] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Direct Studio Contact Bar */}
          <div className="bg-white border border-[#B99A60]/40 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#B99A60] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                    Phone
                  </p>
                  <a
                    href={`tel:+91${cleanPhone}`}
                    className="font-medium text-[#29251F] hover:text-[#B99A60] transition-colors"
                  >
                    +91 {cleanPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#B99A60] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                    Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="font-medium text-[#29251F] hover:text-[#B99A60] transition-colors break-all"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B99A60] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                    Location
                  </p>
                  <p className="font-medium text-[#29251F]">{address}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EAE3D6] flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl({ whatsappNumber })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Message ArunKumar N
              </a>
              <Link
                href="/contact#booking-form"
                className="inline-flex items-center justify-center px-6 py-3 border border-[#B99A60] text-[#29251F] text-[11px] tracking-[0.2em] uppercase hover:bg-[#FAF8F2] transition-colors"
              >
                Book Your Event
              </Link>
              {compact && (
                <Link
                  href="/about#photographer-profile"
                  className="inline-flex items-center justify-center px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-[#817363] hover:text-[#29251F] transition-colors"
                >
                  Full Studio Story &rarr;
                </Link>
              )}
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
