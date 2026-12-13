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
  Pause,
  Play,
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

  const [rawFocusedIndex, setRawFocusedIndex] = useState<number | null>(null);
  const [panOffset, setPanOffset] = useState(0);
  const [autoSlide, setAutoSlide] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  // Render up to 30 frames on desktop/laptop, up to 16 frames on mobile for smooth FPS
  const visiblePhotos = photos.slice(0, isMobile ? 16 : 30);
  const maxPan = computeExhibitionWidth(visiblePhotos.length);
  const focusedIndex =
    rawFocusedIndex !== null && rawFocusedIndex < visiblePhotos.length
      ? rawFocusedIndex
      : null;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrubTrackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);

  // High-frequency animation refs (avoid 60fps React re-renders while gliding)
  const panTargetRef = useRef(0);
  const velocityRef = useRef(0);
  const autoDirRef = useRef<1 | -1>(1);
  const isHoveringRef = useRef(false);
  const isDraggingRef = useRef(false);
  const idleResumeAtRef = useRef(0);

  const clampPan = useCallback(
    (val: number) => Math.max(-maxPan, Math.min(maxPan, val)),
    [maxPan]
  );

  const updateProgressBarDOM = useCallback(
    (panValue: number) => {
      if (!progressFillRef.current) return;
      const pct =
        maxPan > 0
          ? Math.min(100, Math.max(8, ((panValue + maxPan) / (maxPan * 2)) * 100))
          : 50;
      progressFillRef.current.style.width = `${pct}%`;
    },
    [maxPan]
  );

  const setPanImmediate = useCallback(
    (nextPan: number, syncState = true) => {
      const clamped = clampPan(nextPan);
      panTargetRef.current = clamped;
      updateProgressBarDOM(clamped);
      if (syncState) {
        setPanOffset(clamped);
      }
    },
    [clampPan, updateProgressBarDOM]
  );

  const handleResetCamera = useCallback(() => {
    velocityRef.current = 0;
    setRawFocusedIndex(null);
    setPanImmediate(0, true);
  }, [setPanImmediate]);

  // Keep continuous momentum & silky slideshow auto-glide loop running without React state thrashing
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastUiSync = lastTime;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let changed = false;

      if (focusedIndex === null && maxPan > 0) {
        // Apply inertial glide after finger flicks or mouse drags
        if (!isDraggingRef.current && Math.abs(velocityRef.current) > 0.015) {
          const next = panTargetRef.current + velocityRef.current * dt;
          const clamped = clampPan(next);
          panTargetRef.current = clamped;
          // Bounce softly or stop velocity cleanly at ends
          if (clamped !== next) {
            velocityRef.current = 0;
          } else {
            velocityRef.current *= Math.exp(-5.2 * dt);
          }
          changed = true;
        } else if (!isDraggingRef.current) {
          velocityRef.current = 0;

          // Gentle auto-glide slideshow when enabled, not reduced-motion, and user is idle
          const canAutoGlide =
            autoSlide &&
            !prefersReducedMotion &&
            !isHoveringRef.current &&
            now >= idleResumeAtRef.current;

          if (canAutoGlide) {
            const glideSpeed = 0.48; // calm museum glide speed (units/sec)
            let next = panTargetRef.current + autoDirRef.current * glideSpeed * dt;
            if (next >= maxPan) {
              next = maxPan;
              autoDirRef.current = -1;
            } else if (next <= -maxPan) {
              next = -maxPan;
              autoDirRef.current = 1;
            }
            panTargetRef.current = next;
            changed = true;
          }
        }
      }

      if (changed) {
        updateProgressBarDOM(panTargetRef.current);
        // Low-frequency sync so Reset View / Edge arrows reflect boundaries without 60fps re-renders
        if (now - lastUiSync > 220) {
          lastUiSync = now;
          setPanOffset(panTargetRef.current);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    autoSlide,
    clampPan,
    focusedIndex,
    maxPan,
    prefersReducedMotion,
    updateProgressBarDOM,
  ]);

  // Native wheel handler ({ passive: false }) for silky laptop two-finger horizontal trackpad swiping
  const wheelSwipeCooldownRef = useRef(0);
  const wheelFocusedAccumRef = useRef(0);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isHorizontalIntent = absX > absY * 0.65 || (e.shiftKey && absY > 0);

      if (!isHorizontalIntent) return;

      // Prevent browser horizontal back/forward navigation swipe while gliding the gallery
      e.preventDefault();

      const scale = e.deltaMode === 1 ? 32 : 1;
      const rawDelta = (absX > absY * 0.65 ? e.deltaX : e.deltaY) * scale;
      idleResumeAtRef.current = performance.now() + 2600;

      if (focusedIndex !== null) {
        const now = performance.now();
        wheelFocusedAccumRef.current += rawDelta;
        if (
          Math.abs(wheelFocusedAccumRef.current) > 48 &&
          now - wheelSwipeCooldownRef.current > 340
        ) {
          const dir = wheelFocusedAccumRef.current > 0 ? 1 : -1;
          wheelFocusedAccumRef.current = 0;
          wheelSwipeCooldownRef.current = now;
          setRawFocusedIndex((prev) =>
            prev === null
              ? null
              : (prev + dir + visiblePhotos.length) % visiblePhotos.length
          );
        }
        return;
      }

      const deltaPan = rawDelta * 0.013;
      const next = clampPan(panTargetRef.current + deltaPan);
      panTargetRef.current = next;
      // Add subtle inertia tail to complement trackpad precision momentum
      velocityRef.current = Math.max(-14, Math.min(14, rawDelta * 0.09));
      updateProgressBarDOM(next);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [clampPan, focusedIndex, updateProgressBarDOM, visiblePhotos.length]);

  // Keyboard arrows: glide smoothly in overview mode AND navigate frames when focused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "Escape" && focusedIndex !== null) {
        setRawFocusedIndex(null);
      } else if (e.key === "ArrowRight") {
        idleResumeAtRef.current = performance.now() + 2600;
        if (focusedIndex !== null) {
          setRawFocusedIndex((prev) =>
            prev === null ? null : (prev + 1) % visiblePhotos.length
          );
        } else {
          velocityRef.current = 0;
          setPanImmediate(panTargetRef.current + EXHIBITION_SLOT_SPACING, true);
        }
      } else if (e.key === "ArrowLeft") {
        idleResumeAtRef.current = performance.now() + 2600;
        if (focusedIndex !== null) {
          setRawFocusedIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
          );
        } else {
          velocityRef.current = 0;
          setPanImmediate(panTargetRef.current - EXHIBITION_SLOT_SPACING, true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusedIndex, setPanImmediate, visiblePhotos.length]);

  // Mouse Drag & Finger Touch Drag with Inertial Velocity
  const dragStartX = useRef<number | null>(null);
  const dragStartPan = useRef<number>(0);
  const lastMoveSample = useRef<{ x: number; t: number } | null>(null);
  const dragPointerId = useRef<number | null>(null);
  const didDrag = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a, input, [data-no-drag]")) {
      return;
    }
    dragStartX.current = e.clientX;
    dragStartPan.current = panTargetRef.current;
    lastMoveSample.current = { x: e.clientX, t: performance.now() };
    dragPointerId.current = e.pointerId;
    didDrag.current = false;
    velocityRef.current = 0;
    idleResumeAtRef.current = performance.now() + 2600;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || dragPointerId.current !== e.pointerId) {
      return;
    }

    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 6 && !didDrag.current) {
      didDrag.current = true;
      isDraggingRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }

    if (focusedIndex !== null) {
      return;
    }

    if (didDrag.current) {
      const now = performance.now();
      const dragMultiplier = e.pointerType === "touch" ? 0.026 : 0.021;
      const nextPan = clampPan(dragStartPan.current - dx * dragMultiplier);
      panTargetRef.current = nextPan;
      updateProgressBarDOM(nextPan);

      if (lastMoveSample.current) {
        const dt = Math.max(4, now - lastMoveSample.current.t) / 1000;
        const stepDx = e.clientX - lastMoveSample.current.x;
        const instantVel = -(stepDx * dragMultiplier) / dt;
        // Blend for jitter-free flick velocity
        velocityRef.current = Math.max(
          -18,
          Math.min(18, velocityRef.current * 0.45 + instantVel * 0.55)
        );
      }
      lastMoveSample.current = { x: e.clientX, t: now };
      idleResumeAtRef.current = now + 2600;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== e.pointerId) return;

    if (
      focusedIndex !== null &&
      dragStartX.current !== null &&
      Math.abs(e.clientX - dragStartX.current) > 42
    ) {
      const dir = e.clientX - dragStartX.current < 0 ? 1 : -1;
      setRawFocusedIndex((prev) =>
        prev === null
          ? null
          : (prev + dir + visiblePhotos.length) % visiblePhotos.length
      );
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    dragStartX.current = null;
    dragPointerId.current = null;
    lastMoveSample.current = null;
    isDraggingRef.current = false;
    setPanOffset(panTargetRef.current);
  };

  const handleSelectPhoto = useCallback((idx: number) => {
    if (didDrag.current) return;
    if (idx < 0) {
      setRawFocusedIndex(null);
      return;
    }
    velocityRef.current = 0;
    setRawFocusedIndex(idx);
  }, []);

  const handleScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = scrubTrackRef.current;
    if (!track || maxPan <= 0) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const target = -maxPan + ratio * (maxPan * 2);
    velocityRef.current = 0;
    idleResumeAtRef.current = performance.now() + 2600;
    setPanImmediate(target, true);
  };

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
    maxPan > 0
      ? Math.min(100, Math.max(8, ((panOffset + maxPan) / (maxPan * 2)) * 100))
      : 50;

  return (
    <div
      ref={stageRef}
      style={{ touchAction: "pan-y" }}
      className={`relative w-full overflow-hidden border border-[#B99A60]/45 bg-[#F5EFE4] shadow-[0_28px_70px_rgba(41,37,31,0.1)] select-none cursor-grab active:cursor-grabbing ${
        compact
          ? "h-[480px] sm:h-[560px] lg:h-[620px]"
          : "h-[540px] sm:h-[640px] lg:h-[720px]"
      }`}
      onPointerEnter={() => {
        isHoveringRef.current = true;
      }}
      onPointerLeave={(e) => {
        isHoveringRef.current = false;
        handlePointerUp(e);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Subtle Museum Frame Corner Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[#B99A60]/25 z-10"
      />

      {/* Top Overlay Controls */}
      <div className="absolute top-5 inset-x-5 z-20 flex items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2 bg-[#FAF8F2]/92 backdrop-blur-md border border-[#B99A60]/45 shadow-sm text-[10px] tracking-[0.2em] uppercase text-[#29251F]">
          <Sparkles className="w-3.5 h-3.5 text-[#B99A60] shrink-0" />
          <span>
            {focusedIndex !== null
              ? `Artwork ${focusedIndex + 1} of ${visiblePhotos.length}`
              : isMobile
              ? `Swipe ${visiblePhotos.length} Frames • Tap to Inspect`
              : `Two-Finger Swipe, Drag or Arrows • Click to Inspect`}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {focusedIndex === null && !prefersReducedMotion && (
            <button
              type="button"
              onClick={() => {
                idleResumeAtRef.current = 0;
                setAutoSlide((prev) => !prev);
              }}
              aria-label={autoSlide ? "Pause slideshow" : "Play slideshow"}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF8F2]/94 backdrop-blur-md border border-[#B99A60]/50 text-[#29251F] text-[10px] tracking-[0.2em] uppercase hover:bg-[#29251F] hover:text-[#FAF8F2] transition-colors shadow-sm"
            >
              {autoSlide ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#B99A60]" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#B99A60]" />
                  <span className="hidden sm:inline">Auto Slide</span>
                </>
              )}
            </button>
          )}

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
            panOffsetRef={panTargetRef}
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
            onContextLost={handleWebGLFallback}
          />
        )}
      </SceneErrorBoundary>

      {/* Salon Glide & Interactive Scrub Controls when in Overview */}
      {focusedIndex === null && visiblePhotos.length > 2 && (
        <div className="absolute bottom-5 inset-x-5 z-20 flex items-center justify-between gap-4 pointer-events-none">
          <button
            type="button"
            onClick={() => {
              velocityRef.current = 0;
              idleResumeAtRef.current = performance.now() + 2600;
              setPanImmediate(
                panTargetRef.current - EXHIBITION_SLOT_SPACING * 2,
                true
              );
            }}
            disabled={panOffset <= -maxPan + 0.1}
            aria-label="Glide left in 3D gallery"
            className="pointer-events-auto p-3 bg-[#FAF8F2]/94 backdrop-blur-md border border-[#B99A60]/50 text-[#29251F] hover:bg-[#29251F] hover:text-[#FAF8F2] disabled:opacity-35 transition-colors shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            data-no-drag="true"
            className="pointer-events-auto hidden sm:flex items-center gap-3 px-4 py-2.5 bg-[#FAF8F2]/94 backdrop-blur-md border border-[#B99A60]/40 text-[10px] tracking-[0.2em] uppercase text-[#817363] shadow-sm"
          >
            <Compass className="w-3.5 h-3.5 text-[#B99A60] shrink-0" />
            <span>
              3D Ivory Salon &bull; {visiblePhotos.length} Curated Works
            </span>
            <div
              ref={scrubTrackRef}
              role="slider"
              tabIndex={0}
              aria-label="Slide through gallery frames"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(panProgress)}
              onPointerDown={(e) => {
                e.stopPropagation();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {}
                handleScrub(e);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) handleScrub(e);
              }}
              className="w-28 py-2 cursor-pointer flex items-center"
            >
              <span className="w-full h-[3px] bg-[#EAE3D6] overflow-hidden relative rounded-full block">
                <span
                  ref={progressFillRef}
                  className="absolute inset-y-0 left-0 bg-[#B99A60] transition-[width] duration-75"
                  style={{ width: `${panProgress}%` }}
                />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              velocityRef.current = 0;
              idleResumeAtRef.current = performance.now() + 2600;
              setPanImmediate(
                panTargetRef.current + EXHIBITION_SLOT_SPACING * 2,
                true
              );
            }}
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
                  setRawFocusedIndex(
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
                  setRawFocusedIndex((focusedIndex + 1) % visiblePhotos.length)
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
                onClick={() => setRawFocusedIndex(null)}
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
