"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import type { GalleryItem } from "@/types";
import { useExhibitionCapabilities } from "@/hooks/useExhibitionCapabilities";
import {
  EXHIBITION_SLOT_SPACING,
  computeExhibitionWidth,
} from "./GalleryScene3D";

const LazyGalleryScene3D = dynamic(
  () => import("./GalleryScene3D").then((m) => m.GalleryScene3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAF8F2] text-[#817363] gap-3">
        <div className="w-10 h-10 border border-[#B99A60] border-t-transparent rounded-full animate-spin" />
        <p className="text-[11px] tracking-[0.26em] uppercase">
          Preparing 3D Ivory Salon
        </p>
      </div>
    ),
  }
);

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface Exhibition3DProps {
  photos: GalleryItem[];
  onOpenLightbox: (index: number) => void;
  onFallbackToGrid: () => void;
  compact?: boolean;
}

export function Exhibition3D({
  photos,
  onOpenLightbox,
  onFallbackToGrid,
  compact = false,
}: Exhibition3DProps) {
  const { checked, webglSupported, prefersReducedMotion, isMobile } =
    useExhibitionCapabilities();

  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [panOffset, setPanOffset] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);

  // Render up to 30 frames on desktop/laptop, up to 16 frames on mobile for smooth FPS
  const visiblePhotos = photos.slice(0, isMobile ? 16 : 30);
  const maxPan = computeExhibitionWidth(visiblePhotos.length);

  useEffect(() => {
    setFocusedIndex(null);
    setPanOffset(0);
  }, [photos]);

  const handleResetCamera = useCallback(() => {
    setFocusedIndex(null);
    setPanOffset(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusedIndex !== null) {
        setFocusedIndex(null);
      } else if (e.key === "ArrowRight" && focusedIndex !== null) {
        setFocusedIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === "ArrowLeft" && focusedIndex !== null) {
        setFocusedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusedIndex, visiblePhotos.length]);

  // Both Mouse Drag-to-Explore AND Touch Swipe panning
  const dragStartX = useRef<number | null>(null);
  const dragStartPan = useRef<number>(0);
  const didDrag = useRef(false);

  const clampPan = (val: number) => Math.max(-maxPan, Math.min(maxPan, val));

  const handlePointerDown = (e: React.PointerEvent) => {
    if (focusedIndex !== null) return;
    dragStartX.current = e.clientX;
    dragStartPan.current = panOffset;
    didDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null || focusedIndex !== null) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 6) didDrag.current = true;
    setPanOffset(clampPan(dragStartPan.current - dx * 0.022));
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const handleSelectPhoto = useCallback((idx: number) => {
    if (didDrag.current) return;
    if (idx < 0) {
      setFocusedIndex(null);
      return;
    }
    setFocusedIndex(idx);
  }, []);

  const handleWebGLFallback = useCallback(() => {
    setWebglFailed(true);
    onFallbackToGrid();
  }, [onFallbackToGrid]);

  if (checked && (!webglSupported || webglFailed)) {
    return (
      <div className="border border-[#B99A60]/30 bg-white p-8 sm:p-12 text-center space-y-4">
        <p className="font-cormorant italic text-2xl text-[#29251F]">
          Editorial Gallery View Active
        </p>
        <p className="text-sm text-[#817363] max-w-md mx-auto">
          3D hardware acceleration is unavailable on this browser or device, so
          we have displayed our curated high-resolution editorial gallery below.
        </p>
        <button
          type="button"
          onClick={onFallbackToGrid}
          className="px-6 py-3 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase"
        >
          Browse Editorial Grid
        </button>
      </div>
    );
  }

  const activePhoto =
    focusedIndex !== null ? visiblePhotos[focusedIndex] ?? null : null;

  const panProgress =
    maxPan > 0 ? Math.min(100, Math.max(0, ((panOffset + maxPan) / (maxPan * 2)) * 100)) : 50;

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#B99A60]/45 bg-[#F5EFE4] shadow-[0_28px_70px_rgba(41,37,31,0.1)] select-none cursor-grab active:cursor-grabbing ${
        compact
          ? "h-[480px] sm:h-[560px] lg:h-[620px]"
          : "h-[540px] sm:h-[640px] lg:h-[720px]"
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Subtle Museum Frame Corner Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[#B99A60]/25 z-10"
      />

      {/* Top Overlay Controls */}
      <div className="absolute top-5 inset-x-5 z-20 flex items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2 bg-[#FAF8F2]/92 backdrop-blur-md border border-[#B99A60]/45 shadow-sm text-[10px] tracking-[0.22em] uppercase text-[#29251F]">
          <Sparkles className="w-3.5 h-3.5 text-[#B99A60]" />
          <span>
            {focusedIndex !== null
              ? `Artwork ${focusedIndex + 1} of ${visiblePhotos.length}`
              : isMobile
              ? `Swipe ${visiblePhotos.length} Frames • Tap to Inspect`
              : `Drag or Arrow Keys • Click Frame to Inspect`}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {(focusedIndex !== null || Math.abs(panOffset) > 0.2) && (
            <button
              type="button"
              onClick={handleResetCamera}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#29251F] text-[#FAF8F2] text-[10px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset View</span>
            </button>
          )}
        </div>
      </div>

      {/* 3D Canvas */}
      <SceneErrorBoundary onError={handleWebGLFallback}>
        {checked && (
          <LazyGalleryScene3D
            photos={visiblePhotos}
            focusedIndex={focusedIndex}
            onSelectPhoto={handleSelectPhoto}
            panOffset={panOffset}
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
            onContextLost={handleWebGLFallback}
          />
        )}
      </SceneErrorBoundary>

      {/* Salon Glide Controls when in Overview */}
      {focusedIndex === null && visiblePhotos.length > 2 && (
        <div className="absolute bottom-5 inset-x-5 z-20 flex items-center justify-between gap-4 pointer-events-none">
          <button
            type="button"
            onClick={() =>
              setPanOffset((p) => clampPan(p - EXHIBITION_SLOT_SPACING * 2))
            }
            disabled={panOffset <= -maxPan + 0.1}
            aria-label="Glide left in 3D gallery"
            className="pointer-events-auto p-3 bg-[#FAF8F2]/94 backdrop-blur-md border border-[#B99A60]/50 text-[#29251F] hover:bg-[#29251F] hover:text-[#FAF8F2] disabled:opacity-35 transition-colors shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="pointer-events-auto hidden sm:flex items-center gap-3 px-4 py-2.5 bg-[#FAF8F2]/94 backdrop-blur-md border border-[#B99A60]/40 text-[10px] tracking-[0.2em] uppercase text-[#817363] shadow-sm">
            <Compass className="w-3.5 h-3.5 text-[#B99A60] shrink-0" />
            <span>
              3D Ivory Salon &bull; {visiblePhotos.length} Curated Works
            </span>
            <span className="w-20 h-[2px] bg-[#EAE3D6] overflow-hidden relative rounded-full">
              <span
                className="absolute inset-y-0 left-0 bg-[#B99A60] transition-all duration-300"
                style={{ width: `${Math.max(12, panProgress)}%` }}
              />
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setPanOffset((p) => clampPan(p + EXHIBITION_SLOT_SPACING * 2))
            }
            disabled={panOffset >= maxPan - 0.1}
            aria-label="Glide right in 3D gallery"
            className="pointer-events-auto p-3 bg-[#FAF8F2]/94 backdrop-blur-md border border-[#B99A60]/50 text-[#29251F] hover:bg-[#29251F] hover:text-[#FAF8F2] disabled:opacity-35 transition-colors shadow-sm"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Focused Artwork Details Overlay */}
      <AnimatePresence>
        {activePhoto && focusedIndex !== null && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-5 inset-x-5 sm:left-7 sm:right-7 z-20 bg-[#FAF8F2]/95 backdrop-blur-xl border border-[#B99A60]/55 shadow-[0_24px_60px_rgba(41,37,31,0.18)] p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] tracking-[0.24em] uppercase text-[#B99A60]">
                  {activePhoto.category}
                </span>
                {activePhoto.isSample && (
                  <span className="px-2 py-0.5 bg-[#EAE3D6] text-[9px] tracking-[0.18em] uppercase text-[#817363]">
                    Sample Portfolio Preview
                  </span>
                )}
              </div>
              <h3 className="font-playfair text-xl sm:text-2xl text-[#29251F]">
                {activePhoto.title}
              </h3>
              {activePhoto.description && (
                <p className="text-xs sm:text-sm text-[#817363] line-clamp-2">
                  {activePhoto.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setFocusedIndex(
                    (focusedIndex - 1 + visiblePhotos.length) %
                      visiblePhotos.length
                  )
                }
                aria-label="Previous artwork"
                className="p-2.5 border border-[#B99A60]/45 text-[#29251F] hover:bg-[#EAE3D6] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setFocusedIndex((focusedIndex + 1) % visiblePhotos.length)
                }
                aria-label="Next artwork"
                className="p-2.5 border border-[#B99A60]/45 text-[#29251F] hover:bg-[#EAE3D6] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenLightbox(focusedIndex)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#29251F] text-[#29251F] text-[10px] tracking-[0.2em] uppercase hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Expand</span>
              </button>
              <Link
                href={`/contact?event=${encodeURIComponent(
                  activePhoto.category === "Wedding" ||
                    activePhoto.category === "Bride Portraits" ||
                    activePhoto.category === "Groom Portraits" ||
                    activePhoto.category === "Haldi"
                    ? "Wedding Full Package"
                    : activePhoto.category === "Housewarming"
                    ? "House Opening Ceremony"
                    : activePhoto.category === "Birthday"
                    ? "Birthday Function"
                    : activePhoto.category === "Other Celebrations"
                    ? "Other Functions"
                    : activePhoto.category
                )}#booking-form`}
                className="px-4 py-2.5 bg-[#29251F] text-[#FAF8F2] text-[10px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                Enquire
              </Link>
              <button
                type="button"
                onClick={() => setFocusedIndex(null)}
                aria-label="Close artwork focus"
                className="p-2.5 border border-[#EAE3D6] text-[#817363] hover:text-[#29251F] hover:border-[#B99A60] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
