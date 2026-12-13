"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

interface SmoothVideoPlayerProps {
  src: string;
  poster?: string;
  className?: string;
  label?: string;
  fit?: "cover" | "contain";
  objectPosition?: string;
}

/**
 * Hardware-accelerated vertical/cinema video player designed to sit outside
 * CSS 3D `preserve-3d` transforms so browsers keep the video on its native
 * compositor plane, pausing automatically when scrolled offscreen.
 */
export function SmoothVideoPlayer({
  src,
  poster,
  className = "",
  label = "Studio highlight reel",
  fit = "cover",
  objectPosition = "50% 50%",
}: SmoothVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          if (!userPausedRef.current) {
            void video.play().catch(() => {
              // Autoplay blocked by browser policy; user can tap Play
            });
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.15, rootMargin: "200px 0px" }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      userPausedRef.current = false;
      void video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${
        fit === "contain"
          ? "bg-[radial-gradient(ellipse_at_center,#2E261D_0%,#181511_75%)]"
          : "bg-[#29251F]"
      } ${className}`}
      style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-label={label}
        onClick={togglePlay}
        onLoadedData={() => setIsBuffering(false)}
        onCanPlay={() => setIsBuffering(false)}
        onCanPlayThrough={() => setIsBuffering(false)}
        onTimeUpdate={() => {
          if (isBuffering) setIsBuffering(false);
        }}
        onPlaying={() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => {
          if (videoRef.current && videoRef.current.readyState < 3) {
            setIsBuffering(true);
          }
        }}
        style={{ transform: "translateZ(0)", objectPosition }}
        className={`w-full h-full cursor-pointer ${
          fit === "contain" ? "object-contain" : "object-cover"
        }`}
      />

      {isBuffering && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#29251F]/20"
        >
          <span className="w-7 h-7 rounded-full border-2 border-[#B99A60] border-t-transparent animate-spin" />
        </div>
      )}

      {/* Subtle corner playback controls */}
      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          aria-label={isPlaying ? "Pause video" : "Play video"}
          className="p-2 rounded-full bg-[#29251F]/78 backdrop-blur-sm border border-[#B99A60]/60 text-[#FAF8F2] hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleMute();
          }}
          aria-label={isMuted ? "Unmute video" : "Mute video"}
          className="p-2 rounded-full bg-[#29251F]/78 backdrop-blur-sm border border-[#B99A60]/60 text-[#FAF8F2] hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
