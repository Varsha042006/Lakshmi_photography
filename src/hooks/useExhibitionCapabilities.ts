"use client";

import { useEffect, useState } from "react";

export interface ExhibitionCapabilities {
  checked: boolean;
  webglSupported: boolean;
  prefersReducedMotion: boolean;
  isMobile: boolean;
}

export function useExhibitionCapabilities(): ExhibitionCapabilities {
  const [state, setState] = useState<ExhibitionCapabilities>({
    checked: false,
    webglSupported: true,
    prefersReducedMotion: false,
    isMobile: false,
  });

  useEffect(() => {
    let webglSupported = false;
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext("experimental-webgl");
      webglSupported = Boolean(gl);
    } catch {
      webglSupported = false;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    const update = () => {
      setState({
        checked: true,
        webglSupported,
        prefersReducedMotion: motionQuery.matches,
        isMobile: mobileQuery.matches,
      });
    };

    update();
    motionQuery.addEventListener("change", update);
    mobileQuery.addEventListener("change", update);

    return () => {
      motionQuery.removeEventListener("change", update);
      mobileQuery.removeEventListener("change", update);
    };
  }, []);

  return state;
}
