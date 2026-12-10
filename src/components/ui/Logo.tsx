import Link from "next/link";
import { CUSTOM_PIN_IMAGES } from "@/lib/imagery";

interface LogoProps {
  variant?: "light" | "dark" | "compact";
  showTagline?: boolean;
  href?: string;
}

export function Logo({
  variant = "dark",
  showTagline = false,
  href = "/",
}: LogoProps) {
  const isLight = variant === "light";
  const isCompact = variant === "compact";

  const content = (
    <span className="inline-flex items-center gap-3 group">
      <img
        src={CUSTOM_PIN_IMAGES.logoMark}
        alt=""
        aria-hidden="true"
        className={`${
          isCompact ? "h-8" : "h-9 sm:h-11"
        } w-auto object-contain shrink-0 transition-transform duration-500 group-hover:scale-105 drop-shadow-[0_2px_8px_rgba(185,154,96,0.22)]`}
      />

      <span
        aria-hidden="true"
        className={`${
          isCompact ? "h-7" : "h-8 sm:h-9"
        } w-[1px] shrink-0 bg-[#B99A60]/70`}
      />

      <span className="flex flex-col leading-none">
        <span
          className={`font-playfair tracking-[0.16em] uppercase transition-colors duration-300 ${
            isCompact ? "text-sm sm:text-base" : "text-base sm:text-lg"
          } ${isLight ? "text-[#FAF8F2]" : "text-[#29251F]"}`}
        >
          Lakshmi
        </span>
        <span
          className={`text-[9px] sm:text-[10px] tracking-[0.36em] uppercase mt-1 font-medium transition-colors duration-300 ${
            isLight ? "text-[#EAE3D6]" : "text-[#B99A60]"
          }`}
        >
          Photography
        </span>
        {showTagline && (
          <span
            className={`font-cormorant italic text-xs tracking-wide mt-1.5 ${
              isLight ? "text-[#EAE3D6]/85" : "text-[#817363]"
            }`}
          >
            Capturing Moments. Creating Memories.
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="Lakshmi Photography Home">
      {content}
    </Link>
  );
}
