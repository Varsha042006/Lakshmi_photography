"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useExhibitionCapabilities } from "@/hooks/useExhibitionCapabilities";
import { EDITORIAL_IMAGERY } from "@/lib/imagery";

export interface HeroShowcasePhoto {
  imageUrl: string;
  title: string;
  category: string;
}

function createIvoryMatFallbackTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, "#FAF8F2");
  grad.addColorStop(1, "#EAE3D6");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function useHeroPhotoTexture(
  url: string,
  fallback: THREE.Texture | null
): THREE.Texture | null {
  const [loadedTex, setLoadedTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    if (url.startsWith("http://") || url.startsWith("https://")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (!active) return;
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      setLoadedTex(tex);
    };
    img.src = url;
    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    return () => {
      if (loadedTex) loadedTex.dispose();
    };
  }, [loadedTex]);

  return loadedTex || fallback;
}

interface HeroFrameSpec {
  url: string;
  position: [number, number, number];
  rotation: [number, number, number];
  width: number;
  height: number;
  phase: number;
}

function HeroFloatingFrame({
  spec,
  fallbackTexture,
  onClick,
}: {
  spec: HeroFrameSpec;
  fallbackTexture: THREE.Texture | null;
  onClick?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useHeroPhotoTexture(spec.url, fallbackTexture);

  useEffect(() => {
    if (matRef.current && texture) {
      matRef.current.map = texture;
      matRef.current.needsUpdate = true;
    }
  }, [texture]);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const bob = Math.sin(t * 0.8 + spec.phase) * 0.08;
    const hoverZ = hovered ? 0.45 : 0;

    g.position.x = THREE.MathUtils.damp(
      g.position.x,
      spec.position[0] + state.pointer.x * 0.28,
      4.5,
      delta
    );
    g.position.y = THREE.MathUtils.damp(
      g.position.y,
      spec.position[1] + bob + state.pointer.y * 0.18 + (hovered ? 0.14 : 0),
      4.5,
      delta
    );
    g.position.z = THREE.MathUtils.damp(
      g.position.z,
      spec.position[2] + hoverZ,
      5,
      delta
    );

    g.rotation.y = THREE.MathUtils.damp(
      g.rotation.y,
      spec.rotation[1] + state.pointer.x * 0.14,
      5,
      delta
    );
    g.rotation.x = THREE.MathUtils.damp(
      g.rotation.x,
      spec.rotation[0] - state.pointer.y * 0.1,
      5,
      delta
    );
  });

  const pad = 0.11;
  const border = 0.055;
  const outerW = spec.width + pad * 2 + border * 2;
  const outerH = spec.height + pad * 2 + border * 2;

  return (
    <group
      ref={groupRef}
      position={spec.position}
      rotation={spec.rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      {/* Champagne-Gold Outer Frame */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[outerW, outerH, 0.06]} />
        <meshStandardMaterial
          color="#C9A86A"
          emissive="#4A3614"
          emissiveIntensity={0.22}
          metalness={0.65}
          roughness={0.32}
        />
      </mesh>

      {/* Ivory Museum Mat */}
      <mesh position={[0, 0, 0.012]}>
        <boxGeometry args={[spec.width + pad * 2, spec.height + pad * 2, 0.02]} />
        <meshBasicMaterial color="#FAF8F2" toneMapped={false} />
      </mesh>

      {/* Photograph Plane */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[spec.width, spec.height]} />
        <meshBasicMaterial
          ref={matRef}
          map={texture || undefined}
          color="#FFFFFF"
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function GoldLightMotes() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 56;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    return arr;
  }, []);

  const dotTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255, 245, 220, 1)");
    g.addColorStop(0.5, "rgba(185, 154, 96, 0.7)");
    g.addColorStop(1, "rgba(185, 154, 96, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    pts.rotation.y = THREE.MathUtils.damp(
      pts.rotation.y,
      state.pointer.x * 0.14,
      3,
      delta
    );
    pts.rotation.x = THREE.MathUtils.damp(
      pts.rotation.x,
      -state.pointer.y * 0.1,
      3,
      delta
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        map={dotTex || undefined}
        transparent
        opacity={0.75}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#F0D7A0"
      />
    </points>
  );
}

function HeroSceneCanvas({
  photos,
  onSelectFrame,
}: {
  photos: HeroShowcasePhoto[];
  onSelectFrame?: () => void;
}) {
  const fallbackTexture = useMemo(() => createIvoryMatFallbackTexture(), []);

  useEffect(() => {
    return () => {
      if (fallbackTexture) fallbackTexture.dispose();
    };
  }, [fallbackTexture]);

  const specs: HeroFrameSpec[] = useMemo(() => {
    const urls = [
      photos[0]?.imageUrl || EDITORIAL_IMAGERY.heroFrameBride,
      photos[1]?.imageUrl || EDITORIAL_IMAGERY.heroFrameWedding,
      photos[2]?.imageUrl || EDITORIAL_IMAGERY.heroFrameEngagement,
    ];
    return [
      {
        url: urls[0],
        position: [2.25, 0.35, 0.4],
        rotation: [0.03, -0.28, -0.02],
        width: 1.85,
        height: 2.35,
        phase: 0.2,
      },
      {
        url: urls[1],
        position: [4.2, -0.45, -0.55],
        rotation: [-0.02, -0.42, 0.03],
        width: 1.5,
        height: 1.9,
        phase: 1.8,
      },
      {
        url: urls[2],
        position: [0.65, -1.05, 0.85],
        rotation: [-0.05, -0.16, 0.02],
        width: 1.24,
        height: 1.56,
        phase: 3.1,
      },
    ];
  }, [photos]);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={1.2} color="#FFF8EA" />
      <directionalLight position={[4, 6, 6]} intensity={1.5} color="#FFEBC2" />
      <pointLight position={[-3, 2, 4]} intensity={0.9} color="#E6C98B" />

      <GoldLightMotes />

      {specs.map((spec, idx) => (
        <HeroFloatingFrame
          key={`${spec.url}-${idx}`}
          spec={spec}
          fallbackTexture={fallbackTexture}
          onClick={onSelectFrame}
        />
      ))}
    </Canvas>
  );
}

const LazyHeroCanvas = dynamic(() => Promise.resolve(HeroSceneCanvas), {
  ssr: false,
});

export function HeroScene3D({
  photos,
  onSelectFrame,
}: {
  photos: HeroShowcasePhoto[];
  onSelectFrame?: () => void;
}) {
  const { checked, webglSupported, prefersReducedMotion, isMobile } =
    useExhibitionCapabilities();

  if (!checked || !webglSupported || prefersReducedMotion || isMobile) {
    return null;
  }

  return (
    <div className="hidden lg:block absolute inset-0 z-[5]">
      <LazyHeroCanvas photos={photos} onSelectFrame={onSelectFrame} />
    </div>
  );
}
