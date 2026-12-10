"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  X,
  ZoomIn,
} from "lucide-react";
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryItem,
} from "@/types";
import { Exhibition3D } from "./Exhibition3D";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { useExhibitionCapabilities } from "@/hooks/useExhibitionCapabilities";
import {
  getVideoPoster,
  interleaveGalleryByCategory,
  isVideoUrl,
} from "@/lib/imagery";

interface GalleryPortfolioProps {
  initialPhotos: GalleryItem[];
  defaultView?: "3d" | "grid";
}

export function GalleryPortfolio({
  initialPhotos,
  defaultView = "3d",
}: GalleryPortfolioProps) {
  const { checked, webglSupported, prefersReducedMotion } =
    useExhibitionCapabilities();
  const shouldReduceMotion = useReducedMotion();

  const [viewMode, setViewMode] = useState<"3d" | "grid">(defaultView);
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryCategory>("All");
  const [photos, setPhotos] = useState<GalleryItem[]>(initialPhotos);
  const [loading, setLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!checked) return;
    if (!webglSupported || prefersReducedMotion) {
      setViewMode("grid");
    }
  }, [checked, webglSupported, prefersReducedMotion]);

  const handleCategoryChange = async (category: GalleryCategory) => {
    setSelectedCategory(category);
    setLoading(true);
    try {
      const url =
        category === "All"
          ? "/api/gallery"
          : `/api/gallery?category=${encodeURIComponent(category)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPhotos(data.photos || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const exhibitionPhotos =
    selectedCategory === "All" ? interleaveGalleryByCategory(photos) : photos;

  const openExhibitionLightbox = (exhibitionIdx: number) => {
    const picked = exhibitionPhotos[exhibitionIdx];
    if (!picked) {
      openLightbox(exhibitionIdx);
      return;
    }
    const originalIdx = photos.findIndex((p) => p.id === picked.id);
    openLightbox(originalIdx >= 0 ? originalIdx : exhibitionIdx);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activePhoto =
    lightboxIndex !== null ? photos[lightboxIndex] ?? null : null;

  return (
    <div className="space-y-12">
      {/* Top Toolbar: Animated Category Filters + 3D / Editorial Grid Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div
          className="flex flex-wrap items-center justify-center xl:justify-start gap-2"
          role="tablist"
          aria-label="Filter portfolio by event category"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(category)}
                className={`relative px-4 py-2 text-[11px] tracking-[0.18em] uppercase transition-colors duration-300 border ${
                  active
                    ? "text-[#FAF8F2] border-[#29251F]"
                    : "bg-transparent text-[#29251F]/80 border-[#B99A60]/35 hover:border-[#B99A60] hover:text-[#29251F]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="lp-gallery-tab"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 bg-[#29251F] -z-10"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* View Mode Switcher */}
        <div
          className="inline-flex items-center self-center xl:self-auto border border-[#B99A60]/40 bg-white p-1 shrink-0"
          role="group"
          aria-label="Select gallery viewing mode"
        >
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            disabled={checked && !webglSupported}
            className={`inline-flex items-center gap-2 px-4 py-2 text-[10px] tracking-[0.2em] uppercase transition-colors ${
              viewMode === "3d"
                ? "bg-[#29251F] text-[#FAF8F2]"
                : "text-[#817363] hover:text-[#29251F] disabled:opacity-40"
            }`}
          >
            <Box className="w-3.5 h-3.5 text-[#B99A60]" />
            <span>3D Exhibition ({Math.min(photos.length, 30)})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-[10px] tracking-[0.2em] uppercase transition-colors ${
              viewMode === "grid"
                ? "bg-[#29251F] text-[#FAF8F2]"
                : "text-[#817363] hover:text-[#29251F]"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#B99A60]" />
            <span>All Frames ({photos.length})</span>
          </button>
        </div>
      </div>

      {/* Loading or Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="aspect-[4/5] bg-[#EAE3D6]/70 animate-pulse"
            />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <div className="text-center py-20 px-6 border border-[#B99A60]/25 bg-white/50">
          <p className="font-cormorant italic text-2xl text-[#29251F] mb-2">
            Curating New Memories
          </p>
          <p className="text-sm text-[#817363] max-w-md mx-auto">
            Photographs for this category are currently being curated in our
            studio. Please explore All or contact us to view full event albums.
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCategory}-${viewMode}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-16"
          >
            {viewMode === "3d" && (
              <Exhibition3D
                photos={exhibitionPhotos}
                onOpenLightbox={openExhibitionLightbox}
                onFallbackToGrid={() => setViewMode("grid")}
              />
            )}

            {/* 3D Perspective Editorial Masonry Wall below or as full view */}
            <div>
              {viewMode === "3d" && (
                <div className="flex items-center justify-between border-b border-[#EAE3D6] pb-4 mb-8">
                  <p className="text-xs tracking-[0.24em] uppercase text-[#817363]">
                    Complete {selectedCategory} Collection &bull; {photos.length}{" "}
                    Photographs
                  </p>
                  <span className="font-cormorant italic text-lg text-[#B99A60]">
                    Click any frame to expand
                  </span>
                </div>
              )}

              <div className="editorial-masonry">
                {photos.map((photo, index) => {
                  const isPortrait = photo.aspectRatio === "portrait";
                  return (
                    <div key={photo.id} className="editorial-masonry-item">
                      <DepthCard3D
                        baseRotateDeg={index % 2 === 0 ? -0.5 : 0.5}
                        intensity={6}
                        className="group"
                      >
                        <figure
                          className="relative overflow-hidden bg-white p-2.5 border border-[#B99A60]/35 shadow-[0_20px_50px_rgba(41,37,31,0.09)] cursor-pointer"
                          onClick={() => openLightbox(index)}
                        >
                          <div
                            className={`relative w-full overflow-hidden bg-[#EAE3D6]/40 ${
                              isPortrait ? "aspect-[4/5]" : "aspect-[4/3]"
                            }`}
                          >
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
                                alt={`${photo.title} — ${photo.category} by Lakshmi Photography Davangere`}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#29251F]/70 via-[#29251F]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-between p-4">
                              <div className="flex justify-between items-center">
                                {photo.isSample ? (
                                  <span className="px-2 py-0.5 bg-[#FAF8F2]/90 text-[9px] tracking-widest uppercase text-[#29251F]">
                                    Sample
                                  </span>
                                ) : (
                                  <span />
                                )}
                                <span className="p-2 bg-[#FAF8F2]/90 text-[#29251F]">
                                  <ZoomIn className="w-4 h-4" />
                                </span>
                              </div>
                            </div>
                          </div>
                          <figcaption className="pt-3 px-1 flex items-baseline justify-between gap-2">
                            <span className="font-playfair text-base text-[#29251F]">
                              {photo.title}
                            </span>
                            <span className="text-[10px] tracking-[0.2em] uppercase text-[#B99A60] shrink-0">
                              {photo.category}
                            </span>
                          </figcaption>
                        </figure>
                      </DepthCard3D>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Full-Screen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#29251F]/96 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onTouchStart={(e) => {
            touchStartX.current = e.changedTouches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            if (delta > 45) showPrev();
            if (delta < -45) showNext();
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between text-[#EAE3D6]">
            <div className="text-xs tracking-[0.2em] uppercase text-[#B99A60]">
              {lightboxIndex + 1} / {photos.length} &bull;{" "}
              {activePhoto.category}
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
                className="max-h-[75vh] max-w-full object-contain"
              />
            ) : (
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[75vh] max-w-full object-contain select-none"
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

            {photos.length > 1 && (
              <div className="flex sm:hidden items-center gap-3 self-end">
                <button
                  type="button"
                  onClick={showPrev}
                  className="px-4 py-2 border border-[#B99A60]/40 text-xs uppercase tracking-widest text-[#FAF8F2]"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="px-4 py-2 border border-[#B99A60]/40 text-xs uppercase tracking-widest text-[#FAF8F2]"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
