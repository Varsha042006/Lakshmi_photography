"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { GalleryItem } from "@/types";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { Exhibition3D } from "@/components/gallery/Exhibition3D";
import { getVideoPoster, isVideoUrl } from "@/lib/imagery";

interface StoriesSectionProps {
  photos: GalleryItem[];
}

export function StoriesSection({ photos }: StoriesSectionProps) {
  const router = useRouter();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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
              Glide smoothly through our floating 3D ivory salon with your
              fingers, trackpad, or mouse—loaded live from our studio portfolio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-xs tracking-[0.24em] uppercase text-[#29251F] border-b border-[#B99A60] pb-1.5 hover:text-[#B99A60] transition-colors"
            >
              Open Full 3D Gallery ({photos.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </EditorialReveal>

        {/* Interactive 3D Exhibition Salon */}
        {photos.length > 0 && (
          <div className="mb-10">
            <Exhibition3D
              photos={photos}
              onOpenLightbox={(idx) => setLightboxIndex(idx)}
              onFallbackToGrid={() => {
                router.push("/gallery");
              }}
            />
          </div>
        )}

        <div className="mt-10 text-center">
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
