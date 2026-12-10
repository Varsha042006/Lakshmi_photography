import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lakshmiphotographydavangere.com"
  ),
  title: {
    default:
      "Lakshmi Photography | Wedding & Event Photographer in Davangere, Karnataka",
    template: "%s | Lakshmi Photography — Davangere",
  },
  description:
    "Lakshmi Photography offers timeless wedding photography, engagement portraits, naming ceremony, housewarming, and event photography services in Davangere, Karnataka. Capturing Moments. Creating Memories.",
  keywords: [
    "Wedding photographer in Davangere",
    "Photography services in Davangere",
    "Engagement photography Davangere",
    "Wedding photography Karnataka",
    "Event photographer Davangere",
    "Lakshmi Photography Davangere",
  ],
  openGraph: {
    title: "Lakshmi Photography — Capturing Moments. Creating Memories.",
    description:
      "Luxury editorial wedding and event photography studio in Davangere, Karnataka, India.",
    type: "website",
    locale: "en_IN",
    siteName: "Lakshmi Photography",
    images: [
      {
        url: EDITORIAL_IMAGERY.openGraph,
        width: 1200,
        height: 630,
        alt: "Lakshmi Photography Wedding Showcase in Davangere",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "PhotographyBusiness",
    name: "Lakshmi Photography",
    description:
      "Wedding and event photography studio in Davangere, Karnataka, India. Capturing Moments. Creating Memories.",
    telephone: "+91-9945940956",
    email: "kumararun6643@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Honda Circle, Davalpete",
      addressLocality: "Davanagere",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    areaServed: "Davangere and Karnataka, India",
    priceRange: "Contact Us for Packages",
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Great+Vibes&family=Inter:wght@300;400;500;600&family=Playfair+Display:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="bg-[#FAF8F2] text-[#29251F] antialiased selection:bg-[#B99A60]/25 selection:text-[#29251F]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
