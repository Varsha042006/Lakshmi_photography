import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { HeroSection } from "@/components/home/HeroSection";
import { IntroStorySection } from "@/components/home/IntroStorySection";
import { StoriesSection } from "@/components/home/StoriesSection";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { AboutStorySection } from "@/components/home/AboutStorySection";
import { PhotographerProfile } from "@/components/about/PhotographerProfile";
import { ReviewsShowcase } from "@/components/home/ReviewsShowcase";
import { BookingSection } from "@/components/home/BookingSection";
import {
  getActiveServices,
  getApprovedReviews,
  getPublicSettings,
  getPublishedGallery,
} from "@/lib/public-data";
import { CUSTOM_PIN_IMAGES, interleaveGalleryByCategory } from "@/lib/imagery";

export const dynamic = "force-dynamic";

const WHY_CHOOSE_PILLARS = [
  {
    number: "01",
    title: "Attention to Detail",
    text: "From delicate floral garlands and sacred rituals to quiet glances between family members, we notice the subtleties that complete your story.",
  },
  {
    number: "02",
    title: "Beautifully Captured Memories",
    text: "Natural colour tones, thoughtful framing, and timeless editing ensure your photographs age with warmth and elegance.",
  },
  {
    number: "03",
    title: "Professional Approach",
    text: "Calm, punctual, and unobtrusive coverage that respects the sanctity and rhythm of every traditional and modern celebration.",
  },
  {
    number: "04",
    title: "Personalized Event Coverage",
    text: "Every wedding, naming ceremony, or family function is planned around your schedule, traditions, and meaningful priorities.",
  },
  {
    number: "05",
    title: "Customer-Focused Service",
    text: "Clear communication from your first enquiry to final gallery delivery, keeping your family comfortable at every step.",
  },
];

export default async function HomePage() {
  const [settings, services, galleryPhotos, approvedReviews] =
    await Promise.all([
      getPublicSettings(),
      getActiveServices(),
      getPublishedGallery(),
      getApprovedReviews(),
    ]);

  const heroFeatured = [
    galleryPhotos.find((p) => p.imageUrl === CUSTOM_PIN_IMAGES.brideRed) ||
      galleryPhotos.find((p) => p.category === "Bride Portraits"),
    galleryPhotos.find((p) => p.imageUrl === CUSTOM_PIN_IMAGES.weddingCouple) ||
      galleryPhotos.find((p) => p.category === "Wedding"),
    galleryPhotos.find(
      (p) => p.imageUrl === CUSTOM_PIN_IMAGES.engagementHands
    ) || galleryPhotos.find((p) => p.category === "Engagement"),
  ].filter((p): p is (typeof galleryPhotos)[number] => Boolean(p));

  const curatedStories = interleaveGalleryByCategory(galleryPhotos);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar transparentHero whatsappNumber={settings.whatsapp} />

      <main className="flex-1">
        {/* 1. CINEMATIC 3D PARALLAX HERO */}
        <HeroSection
          tagline={settings.tagline}
          featuredPhotos={
            heroFeatured.length === 3 ? heroFeatured : galleryPhotos.slice(0, 3)
          }
        />

        {/* 2. EDITORIAL 3D INTRODUCTION */}
        <IntroStorySection />

        {/* 3. STORIES WORTH REMEMBERING + 3D IVORY EXHIBITION */}
        <StoriesSection photos={curatedStories} />

        {/* 4. ASYMMETRICAL INTERACTIVE SERVICES */}
        <ServicesShowcase
          services={services}
          whatsappNumber={settings.whatsapp}
        />

        {/* 5. EDITORIAL STORYTELLING ABOUT */}
        <AboutStorySection
          aboutStory={settings.aboutStory}
          location={settings.location}
        />

        {/* 5b. PRINCIPAL PHOTOGRAPHER & VIDEOGRAPHER PROFILE */}
        <PhotographerProfile whatsappNumber={settings.whatsapp} compact />

        {/* 6. OUR COMMITMENT */}
        <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-14 bg-[#FAF8F2]">
          <div className="max-w-[1600px] mx-auto">
            <EditorialReveal className="max-w-2xl mb-16 space-y-4">
              <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60]">
                Our Commitment
              </p>
              <h2 className="font-playfair text-3xl sm:text-5xl text-[#29251F] font-normal">
                Why Families Trust Lakshmi Photography
              </h2>
            </EditorialReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 border-t border-[#B99A60]/30 pt-12">
              {WHY_CHOOSE_PILLARS.map((pillar, index) => (
                <EditorialReveal
                  key={pillar.number}
                  delay={index * 0.05}
                  className="space-y-3 bg-white/70 p-6 border border-[#EAE3D6] shadow-[0_14px_35px_rgba(41,37,31,0.04)]"
                >
                  <span className="font-cormorant italic text-2xl text-[#B99A60]">
                    {pillar.number}
                  </span>
                  <h3 className="font-playfair text-xl text-[#29251F]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#817363] leading-relaxed">
                    {pillar.text}
                  </p>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FLOATING 3D CUSTOMER REVIEWS (GENUINE ADMIN-APPROVED ONLY) */}
        <ReviewsShowcase reviews={approvedReviews} />

        {/* 8. FULL-WIDTH ATMOSPHERIC BOOKING EXPERIENCE */}
        <BookingSection
          phone={settings.phone}
          whatsappNumber={settings.whatsapp}
          location={settings.location}
        />
      </main>

      {/* 9. SOPHISTICATED FOOTER */}
      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
