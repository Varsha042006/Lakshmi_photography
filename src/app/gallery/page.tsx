import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { GalleryPortfolio } from "@/components/gallery/GalleryPortfolio";
import { getPublicSettings, getPublishedGallery } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio Gallery",
  description:
    "Explore wedding, engagement, naming ceremony, housewarming, birthday, and family celebration photographs captured by Lakshmi Photography in Davangere, Karnataka.",
};

export default async function GalleryPage() {
  const [settings, photos] = await Promise.all([
    getPublicSettings(),
    getPublishedGallery(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar whatsappNumber={settings.whatsapp} />

      <main className="flex-1 pt-28 sm:pt-36 pb-20 px-5 sm:px-8 lg:px-14">
        <div className="max-w-[1600px] mx-auto">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60] mb-4">
              Digital Photography Museum
            </p>
            <h1 className="font-playfair text-4xl sm:text-6xl font-normal">
              The 3D Portfolio Exhibition
            </h1>
            <div className="w-16 h-[1px] bg-[#B99A60] mx-auto my-6" />
            <p className="text-sm sm:text-base text-[#817363] leading-relaxed">
              Drag to glide through our floating champagne-gold gallery frames,
              filter by celebration category, or click any photograph to expand
              in full-screen clarity.
            </p>
          </header>

          <GalleryPortfolio initialPhotos={photos} />

          <div className="mt-20 pt-14 border-t border-[#EAE3D6] text-center space-y-5">
            <h2 className="font-playfair text-3xl font-normal">
              Ready to Preserve Your Celebration?
            </h2>
            <p className="text-sm text-[#817363]">
              Share your event date and location to check availability in
              Davangere and across Karnataka.
            </p>
            <Link
              href="/contact#booking-form"
              className="inline-block px-8 py-4 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.24em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
            >
              Book Your Event
            </Link>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
