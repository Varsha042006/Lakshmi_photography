"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  X,
  ZoomIn,
} from "lucide-react";
import type { GalleryItem } from "@/types";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { Exhibition3D } from "@/components/gallery/Exhibition3D";
import { useExhibitionCapabilities } from "@/hooks/useExhibitionCapabilities";
import { getVideoPoster, isVideoUrl } from "@/lib/imagery";

interface StoriesSectionProps {
  photos: GalleryItem[];
}

export function StoriesSection({ photos }: StoriesSectionProps) {
  const { checked, webglSupported } = useExhibitionCapabilities();
  const [show3D, setShow3D] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Showcase 10 distinct photographs across Wedding, Bride, Groom, Haldi, Engagement, Rituals, & Family
  const wallPhotos = photos.slice(0, 10);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }, [photos.length]);
  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  }, [photos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activePhoto =
    lightboxIndex !== null ? photos[lightboxIndex] ?? null : null;

  const renderFloatingPanel = (
    photo: GalleryItem,
    index: number,
    aspectClass: string,
    rotateDeg: number
  ) => (
    <DepthCard3D baseRotateDeg={rotateDeg} intensity={8} className="group">
      <button
        type="button"
        onClick={() => setLightboxIndex(index)}
        className="w-full text-left block bg-[#FAF8F2] p-2.5 sm:p-3.5 border border-[#B99A60]/45 shadow-[0_26px_62px_rgba(41,37,31,0.13)]"
      >
        <div className={`${aspectClass} overflow-hidden bg-[#EAE3D6] relative`}>
          {isVideoUrl(photo.imageUrl) ? (
            <video
              src={photo.imageUrl}
              poster={getVideoPoster(photo.imageUrl)}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={photo.imageUrl}
              alt={`${photo.title} — ${photo.category}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <span className="absolute top-3 right-3 p-2 bg-[#FAF8F2]/90 text-[#29251F] opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="w-4 h-4" />
          </span>
        </div>
        <div className="pt-3.5 flex items-baseline justify-between gap-3">
          <h3 className="font-playfair text-lg sm:text-xl text-[#29251F]">
            {photo.title}
          </h3>
          <span className="text-[10px] tracking-[0.22em] uppercase text-[#B99A60] shrink-0">
            {photo.category}
          </span>
        </div>
      </button>
    </DepthCard3D>
  );

  return (
    <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-14 bg-white border-y border-[#EAE3D6] overflow-hidden">
      <div className="max-w-[1600px] mx-auto">
        <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-3xl">
            <p className="text-[11px] tracking-[0.32em] uppercase text-[#B99A60]">
              Featured Stories &bull; Digital Exhibition
            </p>
            <h2 className="font-playfair text-4xl sm:text-5xl lg:text-6xl text-[#29251F] font-normal leading-tight">
              Stories Worth Remembering
            </h2>
            <p className="text-sm sm:text-base text-[#817363] max-w-2xl">
              Drag to glide through our floating 3D ivory salon or inspect the
              layered editorial exhibition wall below—loaded live from our
              studio portfolio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {(!checked || webglSupported) && photos.length > 0 && (
              <button
                type="button"
                onClick={() => setShow3D((prev) => !prev)}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#B99A60]/60 bg-[#FAF8F2] text-[10px] tracking-[0.22em] uppercase text-[#29251F] hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
              >
                {show3D ? (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5 text-[#B99A60]" />
                    <span>Hide 3D Salon</span>
                  </>
                ) : (
                  <>
                    <Box className="w-3.5 h-3.5 text-[#B99A60]" />
                    <span>Launch 3D Salon</span>
                  </>
                )}
              </button>
            )}

            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-xs tracking-[0.24em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1.5 hover:text-[#B99A60] transition-colors"
            >
              Open Full 3D Gallery ({photos.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </EditorialReveal>

        {/* Interactive 3D Exhibition Salon */}
        {show3D && photos.length > 0 && (
          <div className="mb-16">
            <Exhibition3D
              photos={photos}
              onOpenLightbox={(idx) => setLightboxIndex(idx)}
              onFallbackToGrid={() => setShow3D(false)}
            />
          </div>
        )}

        {/* Rich 10-Photo Asymmetrical 3D Perspective Wall */}
        {wallPhotos.length > 0 && (
          <div className="space-y-10 lg:space-y-14">
            {/* Row 1: 7 / 5 Oversized Duo */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 items-start">
              {wallPhotos[0] && (
                <div className="md:col-span-7">
                  {renderFloatingPanel(wallPhotos[0], 0, "aspect-[16/10]", -0.9)}
                </div>
              )}
              {wallPhotos[1] && (
                <div className="md:col-span-5 md:mt-10">
                  {renderFloatingPanel(wallPhotos[1], 1, "aspect-[4/5]", 1.2)}
                </div>
              )}
            </div>

            {/* Row 2: Staggered Trio (Haldi / Engagement / Mandap) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 items-start">
              {wallPhotos[2] && (
                <div className="md:col-span-4">
                  {renderFloatingPanel(wallPhotos[2], 2, "aspect-[4/5]", -1.3)}
                </div>
              )}
              {wallPhotos[3] && (
                <div className="md:col-span-4 md:mt-12">
                  {renderFloatingPanel(wallPhotos[3], 3, "aspect-[4/3]", 0.9)}
                </div>
              )}
              {wallPhotos[4] && (
                <div className="md:col-span-4 md:-mt-4">
                  {renderFloatingPanel(wallPhotos[4], 4, "aspect-[16/11]", -1.1)}
                </div>
              )}
            </div>

            {/* Row 3: Groom Portrait + Temple Bridal + Wedding Ritual */}
            {wallPhotos.length > 5 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 items-start">
                {wallPhotos[5] && (
                  <div className="md:col-span-4 md:mt-6">
                    {renderFloatingPanel(wallPhotos[5], 5, "aspect-[4/5]", 1.1)}
                  </div>
                )}
                {wallPhotos[6] && (
                  <div className="md:col-span-4">
                    {renderFloatingPanel(wallPhotos[6], 6, "aspect-[4/5]", -0.8)}
                  </div>
                )}
                {wallPhotos[7] && (
                  <div className="md:col-span-4 md:mt-12">
                    {renderFloatingPanel(wallPhotos[7], 7, "aspect-[4/3]", 1.3)}
                  </div>
                )}
              </div>
            )}

            {/* Row 4: Garden Couple + Baby Naming / Traditions */}
            {wallPhotos.length > 8 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 items-start">
                {wallPhotos[8] && (
                  <div className="md:col-span-7">
                    {renderFloatingPanel(wallPhotos[8], 8, "aspect-[16/10]", -0.8)}
                  </div>
                )}
                {wallPhotos[9] && (
                  <div className="md:col-span-5 md:mt-8">
                    {renderFloatingPanel(wallPhotos[9], 9, "aspect-[4/5]", 1.2)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-16 text-center">
          <Link
            href="/gallery"
            className="inline-block px-10 py-4 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.24em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
          >
            Explore All {photos.length} Photographs in 3D
          </Link>
        </div>
      </div>

      {/* Interactive Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#29251F]/96 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div className="flex items-center justify-between text-[#EAE3D6]">
            <div className="text-xs tracking-[0.2em] uppercase text-[#B99A60]">
              {lightboxIndex + 1} / {photos.length} &bull; {activePhoto.category}
              {activePhoto.isSample ? " • Sample Preview" : ""}
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="p-2 border border-[#B99A60]/40 text-[#FAF8F2] hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="hidden sm:flex absolute left-2 lg:left-4 z-10 p-3 border border-[#B99A60]/40 bg-[#29251F]/70 text-[#FAF8F2] hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {isVideoUrl(activePhoto.imageUrl) ? (
              <video
                src={activePhoto.imageUrl}
                poster={getVideoPoster(activePhoto.imageUrl)}
                autoPlay
                loop
                playsInline
                controls
                className="max-h-[76vh] max-w-full object-contain"
              />
            ) : (
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[76vh] max-w-full object-contain select-none"
              />
            )}

            {photos.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="hidden sm:flex absolute right-2 lg:right-4 z-10 p-3 border border-[#B99A60]/40 bg-[#29251F]/70 text-[#FAF8F2] hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[#B99A60]/25 pt-4">
            <div>
              <h3 className="font-playfair text-xl text-[#FAF8F2]">
                {activePhoto.title}
              </h3>
              {activePhoto.description && (
                <p className="text-sm text-[#EAE3D6]/75 mt-1 max-w-2xl">
                  {activePhoto.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
