import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { PhotographerProfile } from "@/components/about/PhotographerProfile";
import { getPublicSettings, getPublishedGallery } from "@/lib/public-data";
import {
  EDITORIAL_IMAGERY,
  interleaveGalleryByCategory,
  isVideoUrl,
} from "@/lib/imagery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About ArunKumar N & Lakshmi Photography",
  description:
    "Meet ArunKumar N, founder and lead photographer & videographer at Lakshmi Photography (Honda Circle, Davalpete, Davanagere) with over 25 years of detail-focused wedding and event experience.",
};

export default async function AboutPage() {
  const [settings, photos] = await Promise.all([
    getPublicSettings(),
    getPublishedGallery(),
  ]);

  const highlights = interleaveGalleryByCategory(
    photos.filter((p) => !isVideoUrl(p.imageUrl))
  ).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar whatsappNumber={settings.whatsapp} />

      <main className="flex-1 pt-32 sm:pt-40">
        {/* Header */}
        <section className="px-4 sm:px-6 lg:px-10 pb-16 sm:pb-20 text-center max-w-4xl mx-auto">
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60] mb-4">
            About Lakshmi Photography
          </p>
          <h1 className="font-playfair text-4xl sm:text-6xl font-normal leading-tight">
            Behind Every{" "}
            <span className="font-cormorant italic text-[#B99A60]">
              Beautiful Memory.
            </span>
          </h1>
          <div className="w-16 h-[1px] bg-[#B99A60] mx-auto my-6" />
          <p className="font-cormorant italic text-2xl text-[#817363]">
            &ldquo;{settings.tagline}&rdquo;
          </p>
        </section>

        {/* Principal Photographer & Videographer Profile */}
        <PhotographerProfile whatsappNumber={settings.whatsapp} />

        {/* Split Editorial Story with Overlapping 3D Frames */}
        <section className="py-16 sm:py-20 px-5 sm:px-8 lg:px-14 bg-white border-y border-[#EAE3D6]">
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 relative min-h-[480px] sm:min-h-[580px] flex items-center justify-center">
              <div className="w-[66%] z-20">
                <DepthCard3D baseRotateDeg={-1.5} intensity={8} className="group">
                  <div className="bg-[#FAF8F2] p-3 border border-[#B99A60]/45 shadow-[0_28px_65px_rgba(41,37,31,0.16)]">
                    <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                      <img
                        src={EDITORIAL_IMAGERY.aboutPageCenter}
                        alt="Lakshmi Photography Studio Coverage in Davangere"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </DepthCard3D>
              </div>

              <div className="absolute left-0 top-2 w-[42%] z-10">
                <DepthCard3D baseRotateDeg={-2.5} intensity={9} className="group">
                  <div className="bg-white p-2 border border-[#B99A60]/45 shadow-xl">
                    <div className="aspect-[4/3] overflow-hidden bg-[#EAE3D6]">
                      <img
                        src={EDITORIAL_IMAGERY.aboutPageTopLeft}
                        alt="South Indian Wedding Ceremony Beside Temple Pillars"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </DepthCard3D>
              </div>

              <div className="absolute right-0 top-6 w-[36%] z-30">
                <DepthCard3D baseRotateDeg={2.4} intensity={10} className="group">
                  <div className="bg-white p-2 border border-[#B99A60]/60 shadow-xl">
                    <div className="aspect-[4/5] overflow-hidden bg-[#EAE3D6]">
                      <img
                        src={EDITORIAL_IMAGERY.aboutPageTopRight}
                        alt="Traditional Bridal Portrait with Henna and Gold"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </DepthCard3D>
              </div>

              <div className="absolute right-4 bottom-2 w-[46%] z-30">
                <DepthCard3D baseRotateDeg={1.6} intensity={10} className="group">
                  <div className="bg-[#FAF8F2] p-2 border border-[#B99A60]/60 shadow-[0_30px_70px_rgba(41,37,31,0.2)]">
                    <div className="aspect-[16/10] overflow-hidden bg-[#EAE3D6]">
                      <img
                        src={EDITORIAL_IMAGERY.aboutPageBottomRight}
                        alt="Floral Mandap with Chandeliers"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </DepthCard3D>
              </div>
            </div>

            <EditorialReveal delay={0.1} className="lg:col-span-6 space-y-6">
              <p className="text-[11px] tracking-[0.28em] uppercase text-[#B99A60]">
                Our Philosophy
              </p>
              <h2 className="font-playfair text-3xl sm:text-4xl font-normal leading-snug">
                Photography Guided by Emotion, Light, and Respect for Tradition
              </h2>
              <p className="text-base text-[#29251F]/85 leading-relaxed">
                {settings.aboutStory}
              </p>
              <p className="text-base text-[#817363] leading-relaxed">
                From the quiet morning rituals of a traditional South Indian
                wedding to the joyous laughter of a baby&apos;s naming ceremony
                or a family housewarming in Davangere, we approach each gathering
                with calm attentiveness. We never rush authentic moments—instead,
                we anticipate them gently so your family feels completely at ease
                in front of the lens.
              </p>
              <p className="text-base text-[#817363] leading-relaxed">
                Every photograph is thoughtfully curated and finished in warm,
                natural tones so that decades from now, your family can revisit
                the exact warmth of that day.
              </p>
            </EditorialReveal>
          </div>
        </section>

        {/* Three Dimensional Pillars */}
        <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-10 bg-[#FAF8F2]">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <DepthCard3D intensity={6}>
              <div className="h-full bg-white p-8 border border-[#B99A60]/35 shadow-[0_18px_45px_rgba(41,37,31,0.06)] space-y-3">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#B99A60]">
                  01 &bull; Weddings &amp; Celebrations
                </p>
                <h3 className="font-playfair text-2xl">
                  Passion for Meaningful Stories
                </h3>
                <p className="text-sm text-[#817363] leading-relaxed">
                  Weddings and milestone family ceremonies bring generations
                  together. We honor every ritual, exchange of vows, and joyful
                  celebration with artistic care.
                </p>
              </div>
            </DepthCard3D>

            <DepthCard3D intensity={6}>
              <div className="h-full bg-white p-8 border border-[#B99A60]/35 shadow-[0_18px_45px_rgba(41,37,31,0.06)] space-y-3">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#B99A60]">
                  02 &bull; Family Heirloom Focus
                </p>
                <h3 className="font-playfair text-2xl">
                  Preserving Real Emotions
                </h3>
                <p className="text-sm text-[#817363] leading-relaxed">
                  Beyond posed portraits, we look for the subtle embrace of a
                  parent, a child&apos;s wonder, and candid moments of shared
                  happiness across the entire day.
                </p>
              </div>
            </DepthCard3D>

            <DepthCard3D intensity={6}>
              <div className="h-full bg-white p-8 border border-[#B99A60]/35 shadow-[0_18px_45px_rgba(41,37,31,0.06)] space-y-3">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#B99A60]">
                  03 &bull; Personal Experience
                </p>
                <h3 className="font-playfair text-2xl">
                  Thoughtful Client Care
                </h3>
                <p className="text-sm text-[#817363] leading-relaxed">
                  From discussing timelines before your event to delivering your
                  curated gallery smoothly, we ensure a clear, warm, and
                  stress-free experience for every family in Davangere and beyond.
                </p>
              </div>
            </DepthCard3D>
          </div>
        </section>

        {/* Portfolio Highlights */}
        {highlights.length > 0 && (
          <section className="py-20 px-4 sm:px-6 lg:px-10 bg-white border-t border-[#EAE3D6]">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div>
                  <p className="text-[11px] tracking-[0.28em] uppercase text-[#B99A60] mb-2">
                    Portfolio Highlights
                  </p>
                  <h2 className="font-playfair text-3xl sm:text-4xl font-normal">
                    A Glimpse Into Our Work
                  </h2>
                </div>
                <Link
                  href="/gallery"
                  className="text-[11px] tracking-[0.22em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1 self-start sm:self-auto hover:text-[#B99A60]"
                >
                  Enter 3D Gallery
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {highlights.map((item, idx) => (
                  <DepthCard3D
                    key={item.id}
                    baseRotateDeg={idx === 1 ? 0 : idx === 0 ? -1 : 1}
                    intensity={7}
                    className="group"
                  >
                    <Link
                      href="/gallery"
                      className="block bg-[#FAF8F2] p-3 border border-[#B99A60]/35 shadow-[0_20px_50px_rgba(41,37,31,0.1)]"
                    >
                      <div className="aspect-[4/5] bg-[#EAE3D6] overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <p className="mt-3 text-[10px] tracking-[0.22em] uppercase text-[#B99A60]">
                        {item.category}
                      </p>
                      <h3 className="font-playfair text-lg">{item.title}</h3>
                    </Link>
                  </DepthCard3D>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="py-20 px-4 sm:px-6 text-center bg-[#FAF8F2] border-t border-[#EAE3D6]">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="font-playfair text-3xl sm:text-4xl font-normal">
              Planning a Celebration in Davangere or Karnataka?
            </h2>
            <p className="text-sm sm:text-base text-[#817363]">
              We would be honored to hear your story and discuss photography
              coverage tailored to your occasion.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
              <Link
                href="/contact#booking-form"
                className="px-8 py-4 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.24em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                Book Your Event
              </Link>
              <Link
                href="/services"
                className="px-8 py-4 border border-[#B99A60] text-[#29251F] text-[11px] tracking-[0.24em] uppercase hover:bg-white transition-colors"
              >
                View Services
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
