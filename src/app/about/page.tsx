import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { PhotographerProfile } from "@/components/about/PhotographerProfile";
import { getPublicSettings } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About ArunKumar N & Lakshmi Photography",
  description:
    "Meet ArunKumar N, founder and lead photographer & videographer at Lakshmi Photography (Honda Circle, Davalpete, Davanagere) with over 25 years of detail-focused wedding and event experience.",
};

export default async function AboutPage() {
  const settings = await getPublicSettings();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar whatsappNumber={settings.whatsapp} />

      <main className="flex-1 pt-24 sm:pt-28">
        <PhotographerProfile whatsappNumber={settings.whatsapp} />
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
