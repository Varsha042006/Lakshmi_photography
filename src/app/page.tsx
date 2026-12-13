import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { HeroSection } from "@/components/home/HeroSection";
import { IntroStorySection } from "@/components/home/IntroStorySection";
import { StoriesSection } from "@/components/home/StoriesSection";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { PhotographerProfile } from "@/components/about/PhotographerProfile";
import { ReviewsShowcase } from "@/components/home/ReviewsShowcase";
import {
  getActiveServices,
  getApprovedReviews,
  getPublicSettings,
  getPublishedGallery,
} from "@/lib/public-data";
import { CUSTOM_PIN_IMAGES, interleaveGalleryByCategory } from "@/lib/imagery";

export const dynamic = "force-dynamic";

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

  const heroOnlyUrls = new Set<string>([
    CUSTOM_PIN_IMAGES.brideRed,
    CUSTOM_PIN_IMAGES.weddingCouple,
  ]);
  const orderedForStories = [
    ...galleryPhotos.filter((p) => !heroOnlyUrls.has(p.imageUrl)),
    ...galleryPhotos.filter((p) => heroOnlyUrls.has(p.imageUrl)),
  ];
  const curatedStories = interleaveGalleryByCategory(orderedForStories);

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

        {/* 5. PRINCIPAL PHOTOGRAPHER & VIDEOGRAPHER PROFILE */}
        <PhotographerProfile whatsappNumber={settings.whatsapp} compact />

        {/* 6. FLOATING 3D CUSTOMER REVIEWS (GENUINE ADMIN-APPROVED ONLY) */}
        <ReviewsShowcase reviews={approvedReviews} />
      </main>

      {/* 9. SOPHISTICATED FOOTER */}
      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
