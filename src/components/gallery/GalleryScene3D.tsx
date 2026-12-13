"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import type { GalleryItem } from "@/types";
import { getVideoPoster } from "@/lib/imagery";

export interface GalleryScene3DProps {
  photos: GalleryItem[];
  focusedIndex: number | null;
  onSelectPhoto: (index: number) => void;
  panOffset: number;
  panOffsetRef?: { readonly current: number };
  isMobile: boolean;
  prefersReducedMotion: boolean;
  onContextLost: () => void;
}

interface FrameLayout {
  position: [number, number, number];
  rotation: [number, number, number];
  baseWidth: number;
  baseHeight: number;
  phase: number;
}

export const EXHIBITION_SLOT_SPACING = 3.55;

export function computeExhibitionWidth(count: number): number {
  if (count <= 1) return 0;
  return Math.max(0, ((count - 1) * EXHIBITION_SLOT_SPACING) / 2);
}

function computeFrameLayouts(photos: GalleryItem[]): FrameLayout[] {
  const total = photos.length;
  if (total === 0) return [];

  const totalSpan = Math.max(0, (total - 1) * EXHIBITION_SLOT_SPACING);

  return photos.map((photo, index) => {
    const isPortrait = photo.aspectRatio === "portrait";
    const x = index * EXHIBITION_SLOT_SPACING - totalSpan / 2;
    const normalized = total > 1 ? (index / (total - 1)) * 2 - 1 : 0;

    // Gentle panoramic salon arc with alternating vertical cadence and zero overlap
    const zArc = Math.pow(normalized, 2) * 1.15;
    const z = zArc + (index % 2 === 0 ? 0.24 : -0.18);
    const yBase = index % 2 === 0 ? 2.02 : 1.68;
    const rotY = -normalized * 0.14;

    return {
      position: [x, yBase, z],
      rotation: [0, rotY, 0],
      baseWidth: isPortrait ? 1.72 : 2.38,
      baseHeight: isPortrait ? 2.22 : 1.74,
      phase: index * 0.75,
    };
  });
}

function createWarmIvoryFallbackTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, "#FAF8F2");
  grad.addColorStop(0.5, "#F2ECDE");
  grad.addColorStop(1, "#EAE3D6");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(185, 154, 96, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 220, 220);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 18, 64, 64, 64);
  grad.addColorStop(0, "rgba(41, 37, 31, 0.34)");
  grad.addColorStop(0.55, "rgba(41, 37, 31, 0.14)");
  grad.addColorStop(1, "rgba(41, 37, 31, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createGoldMoteTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 244, 214, 1)");
  grad.addColorStop(0.45, "rgba(218, 184, 114, 0.65)");
  grad.addColorStop(1, "rgba(218, 184, 114, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function useReliablePhotoTexture(
  url: string,
  fallbackTexture: THREE.Texture | null
): { texture: THREE.Texture | null; naturalAspect: number | null } {
  const [loadedTexture, setLoadedTexture] = useState<THREE.Texture | null>(
    null
  );
  const [naturalAspect, setNaturalAspect] = useState<number | null>(null);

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
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setNaturalAspect(
          THREE.MathUtils.clamp(img.naturalWidth / img.naturalHeight, 0.65, 1.5)
        );
      }
      setLoadedTexture(tex);
    };

    img.onerror = () => {
      if (!active) return;
      setLoadedTexture(null);
    };

    img.src = url;

    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    return () => {
      if (loadedTexture) {
        loadedTexture.dispose();
      }
    };
  }, [loadedTexture]);

  return { texture: loadedTexture || fallbackTexture, naturalAspect };
}

interface FramedArtworkProps {
  photo: GalleryItem;
  index: number;
  layout: FrameLayout;
  isFocused: boolean;
  anyFocused: boolean;
  onSelect: (index: number) => void;
  prefersReducedMotion: boolean;
  isMobile: boolean;
  placeholderTexture: THREE.Texture | null;
  shadowTexture: THREE.Texture | null;
}

function FramedArtwork({
  photo,
  index,
  layout,
  isFocused,
  anyFocused,
  onSelect,
  prefersReducedMotion,
  isMobile,
  placeholderTexture,
  shadowTexture,
}: FramedArtworkProps) {
  const groupRef = useRef<THREE.Group>(null);
  const photoMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const { texture: activeTexture, naturalAspect } = useReliablePhotoTexture(
    getVideoPoster(photo.imageUrl) || photo.imageUrl,
    placeholderTexture
  );

  useEffect(() => {
    if (photoMatRef.current && activeTexture) {
      photoMatRef.current.map = activeTexture;
      photoMatRef.current.needsUpdate = true;
    }
  }, [activeTexture]);

  // Dynamically respect each photo's natural aspect ratio inside non-overlapping bounds
  const { innerW, innerH } = useMemo(() => {
    if (!naturalAspect) {
      return { innerW: layout.baseWidth, innerH: layout.baseHeight };
    }
    if (naturalAspect >= 1.05) {
      const h = 1.72;
      return { innerW: Math.min(2.48, h * naturalAspect), innerH: h };
    }
    const h = 2.22;
    return {
      innerW: THREE.MathUtils.clamp(h * naturalAspect, 1.46, 2.25),
      innerH: h,
    };
  }, [naturalAspect, layout.baseWidth, layout.baseHeight]);

  const matPadding = 0.16;
  const frameThickness = 0.072;
  const frameDepth = 0.095;

  const matW = innerW + matPadding * 2;
  const matH = innerH + matPadding * 2;
  const outerW = matW + frameThickness * 2;
  const outerH = matH + frameThickness * 2;

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.elapsedTime;
    const floatOffset = prefersReducedMotion
      ? 0
      : Math.sin(t * 0.65 + layout.phase) * (isMobile ? 0.02 : 0.042);

    const hoverLift = hovered && !anyFocused ? 0.14 : 0;
    const focusLift = isFocused ? 0.08 : 0;
    const targetY = layout.position[1] + floatOffset + hoverLift + focusLift;

    const forwardPop = isFocused ? 0.72 : hovered && !anyFocused ? 0.36 : 0;
    const normalX = Math.sin(layout.rotation[1]);
    const normalZ = Math.cos(layout.rotation[1]);

    const targetX = layout.position[0] + normalX * forwardPop;
    const targetZ = layout.position[2] + normalZ * forwardPop;

    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, 6, delta);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 6, delta);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, 6, delta);

    const targetRotX =
      hovered && !anyFocused && !prefersReducedMotion ? -0.035 : 0;
    const targetRotY =
      layout.rotation[1] +
      (hovered && !anyFocused && !prefersReducedMotion
        ? state.pointer.x * 0.06
        : 0);

    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      targetRotX,
      6,
      delta
    );
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      targetRotY,
      6,
      delta
    );

    const targetScale = isFocused ? 1.07 : hovered && !anyFocused ? 1.035 : 1;
    const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, 6, delta);
    group.scale.setScalar(nextScale);
  });

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: isFocused || hovered ? "#D8B979" : "#C4A364",
        emissive: isFocused || hovered ? "#6E521F" : "#3E2D0F",
        emissiveIntensity: isFocused ? 0.34 : hovered ? 0.28 : 0.18,
        metalness: 0.66,
        roughness: 0.26,
      }),
    [isFocused, hovered]
  );

  useEffect(() => {
    return () => {
      goldMaterial.dispose();
    };
  }, [goldMaterial]);

  return (
    <group
      ref={groupRef}
      position={layout.position}
      rotation={layout.rotation}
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
        onSelect(index);
      }}
    >
      {/* Soft ambient gallery shadow halo behind the floating frame */}
      {shadowTexture && (
        <mesh position={[0.04, -0.1, -0.14]}>
          <planeGeometry args={[outerW * 1.24, outerH * 1.22]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            opacity={hovered || isFocused ? 0.72 : 0.52}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Warm dark walnut rear backing */}
      <mesh position={[0, 0, -0.036]}>
        <boxGeometry args={[outerW - 0.02, outerH - 0.02, 0.04]} />
        <meshStandardMaterial color="#352E25" roughness={0.82} metalness={0.12} />
      </mesh>

      {/* Warm cream museum passe-partout mat */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[matW, matH, 0.03]} />
        <meshBasicMaterial color="#FCF9F2" toneMapped={false} />
      </mesh>

      {/* Brushed Champagne-Gold Metallic Frame Borders */}
      <mesh
        position={[0, matH / 2 + frameThickness / 2, 0.015]}
        material={goldMaterial}
      >
        <boxGeometry args={[outerW, frameThickness, frameDepth]} />
      </mesh>
      <mesh
        position={[0, -(matH / 2 + frameThickness / 2), 0.015]}
        material={goldMaterial}
      >
        <boxGeometry args={[outerW, frameThickness, frameDepth]} />
      </mesh>
      <mesh
        position={[-(matW / 2 + frameThickness / 2), 0, 0.015]}
        material={goldMaterial}
      >
        <boxGeometry args={[frameThickness, matH, frameDepth]} />
      </mesh>
      <mesh
        position={[matW / 2 + frameThickness / 2, 0, 0.015]}
        material={goldMaterial}
      >
        <boxGeometry args={[frameThickness, matH, frameDepth]} />
      </mesh>

      {/* Delicate inner gold fillet bevel */}
      <mesh position={[0, 0, 0.016]}>
        <boxGeometry args={[innerW + 0.022, innerH + 0.022, 0.008]} />
        <meshBasicMaterial color="#C9A86A" toneMapped={false} />
      </mesh>

      {/* Subtle brass museum nameplate below the mat */}
      <mesh position={[0, -(matH / 2 + frameThickness + 0.09), 0.006]}>
        <boxGeometry args={[0.62, 0.065, 0.014]} />
        <meshStandardMaterial
          color="#C9A86A"
          metalness={0.7}
          roughness={0.28}
        />
      </mesh>

      {/* Luminous Photograph Surface */}
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[innerW, innerH]} />
        <meshBasicMaterial
          ref={photoMatRef}
          map={activeTexture || undefined}
          color="#FFFFFF"
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function SalonGoldMotes({
  totalWidth,
  prefersReducedMotion,
}: {
  totalWidth: number;
  prefersReducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const moteTex = useMemo(() => createGoldMoteTexture(), []);
  const count = 56;

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sd = new Float32Array(count);
    const span = Math.max(24, totalWidth + 8);
    for (let i = 0; i < count; i += 1) {
      // Deterministic pseudo-random distribution across the salon
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233) * 24634.6345;
      const r3 = Math.sin(i * 39.425) * 18432.1234;
      const fx = r1 - Math.floor(r1);
      const fy = r2 - Math.floor(r2);
      const fz = r3 - Math.floor(r3);
      pos[i * 3] = (fx - 0.5) * span;
      pos[i * 3 + 1] = 0.2 + fy * 3.8;
      pos[i * 3 + 2] = -2.2 + fz * 5.2;
      sd[i] = 0.4 + fx * 0.8;
    }
    return { positions: pos, seeds: sd };
  }, [totalWidth]);

  useEffect(() => {
    return () => {
      if (moteTex) moteTex.dispose();
    };
  }, [moteTex]);

  useFrame((state) => {
    if (prefersReducedMotion || !pointsRef.current) return;
    const attr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      const y = attr.getY(i) + Math.sin(t * 0.45 + i) * 0.0012 * seeds[i];
      attr.setY(i, y > 4.2 ? 0.25 : y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        map={moteTex || undefined}
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#E6C98B"
      />
    </points>
  );
}

function ArchitecturalGalleryHall({
  totalWidth,
}: {
  totalWidth: number;
}) {
  const hallWidth = Math.max(40, totalWidth + 32);

  return (
    <group>
      {/* Seamless polished warm limestone museum floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <planeGeometry args={[hallWidth + 28, 48]} />
        <meshStandardMaterial color="#EBE3D4" roughness={0.86} metalness={0.04} />
      </mesh>

      {/* Warm ivory-parchment gallery wall (clean, unobstructed) */}
      <mesh position={[0, 4.2, -5.2]}>
        <planeGeometry args={[hallWidth + 28, 16]} />
        <meshStandardMaterial color="#F3ECE0" roughness={0.94} />
      </mesh>

      {/* Lower wainscoting panel */}
      <mesh position={[0, -0.02, -5.16]}>
        <planeGeometry args={[hallWidth + 28, 0.7]} />
        <meshStandardMaterial color="#E6DDD0" roughness={0.9} />
      </mesh>

      {/* Champagne-gold architectural dado rail */}
      <mesh position={[0, 0.34, -5.12]}>
        <boxGeometry args={[hallWidth + 24, 0.035, 0.04]} />
        <meshStandardMaterial
          color="#C5A568"
          metalness={0.62}
          roughness={0.28}
        />
      </mesh>

      {/* Upper champagne-gold gallery picture rail */}
      <mesh position={[0, 4.35, -5.12]}>
        <boxGeometry args={[hallWidth + 24, 0.04, 0.04]} />
        <meshStandardMaterial
          color="#C5A568"
          metalness={0.62}
          roughness={0.28}
        />
      </mesh>

      {/* Floor brass inlay trim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.34, 1.95]}>
        <planeGeometry args={[hallWidth * 0.9, 0.032]} />
        <meshBasicMaterial color="#B99A60" />
      </mesh>
    </group>
  );
}

function CameraRig({
  layouts,
  focusedIndex,
  panOffset,
  panOffsetRef,
  spotlightRef,
  isMobile,
  prefersReducedMotion,
}: {
  layouts: FrameLayout[];
  focusedIndex: number | null;
  panOffset: number;
  panOffsetRef?: { readonly current: number };
  spotlightRef: { readonly current: THREE.PointLight | null };
  isMobile: boolean;
  prefersReducedMotion: boolean;
}) {
  const targetLookAt = useRef(new THREE.Vector3(0, 1.85, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 1.85, 0));

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const activePan = panOffsetRef ? panOffsetRef.current : panOffset;
    const { camera } = state;

    if (spotlightRef.current) {
      spotlightRef.current.position.x = THREE.MathUtils.damp(
        spotlightRef.current.position.x,
        activePan,
        7.5,
        delta
      );
    }

    if (focusedIndex !== null && layouts[focusedIndex]) {
      const frame = layouts[focusedIndex];
      const normalX = Math.sin(frame.rotation[1]);
      const normalZ = Math.cos(frame.rotation[1]);

      const baseDist = aspect < 0.85 ? 4.4 : 3.25;
      const parallaxX =
        prefersReducedMotion || isMobile ? 0 : state.pointer.x * 0.12;
      const parallaxY =
        prefersReducedMotion || isMobile ? 0 : state.pointer.y * 0.07;

      const camX =
        frame.position[0] + normalX * (baseDist + 0.5) + parallaxX;
      const camY = frame.position[1] + 0.06 + parallaxY;
      const camZ = frame.position[2] + normalZ * (baseDist + 0.5);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 6.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 6.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 6.5, delta);

      targetLookAt.current.set(
        frame.position[0] + normalX * 0.45,
        frame.position[1] + 0.05,
        frame.position[2] + normalZ * 0.45
      );
    } else {
      const parallaxX =
        prefersReducedMotion || isMobile ? 0 : state.pointer.x * 0.72;
      const parallaxY =
        prefersReducedMotion || isMobile ? 0 : state.pointer.y * 0.24;

      const overviewZ = aspect < 0.85 ? 9.8 : 7.8;
      const targetX = activePan + parallaxX;
      const targetY = 1.92 + parallaxY;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        targetX,
        7.5,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        targetY,
        7.5,
        delta
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        overviewZ,
        7.5,
        delta
      );

      targetLookAt.current.set(activePan * 0.96, 1.84, -0.2);
    }

    currentLookAt.current.lerp(targetLookAt.current, 1 - Math.exp(-7.2 * delta));
    camera.lookAt(currentLookAt.current);
  });

  return null;
}

export function GalleryScene3D({
  photos,
  focusedIndex,
  onSelectPhoto,
  panOffset,
  panOffsetRef,
  isMobile,
  prefersReducedMotion,
  onContextLost,
}: GalleryScene3DProps) {
  const layouts = useMemo(() => computeFrameLayouts(photos), [photos]);
  const totalWidth = Math.max(12, photos.length * EXHIBITION_SLOT_SPACING);
  const spotlightRef = useRef<THREE.PointLight | null>(null);
  const placeholderTexture = useMemo(
    () => createWarmIvoryFallbackTexture(),
    []
  );
  const shadowTexture = useMemo(() => createSoftShadowTexture(), []);

  useEffect(() => {
    return () => {
      if (placeholderTexture) placeholderTexture.dispose();
      if (shadowTexture) shadowTexture.dispose();
    };
  }, [placeholderTexture, shadowTexture]);

  return (
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.92, 7.8], fov: 44, near: 0.1, far: 70 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      }}
      onPointerMissed={() => {
        if (focusedIndex !== null) {
          onSelectPhoto(-1);
        }
      }}
      onCreated={({ gl, scene }) => {
        scene.background = new THREE.Color("#F5EFE4");
        scene.fog = new THREE.Fog("#F5EFE4", 16, 40);

        const canvas = gl.domElement;
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onContextLost();
        });
      }}
    >
      {/* Warm Museum & Champagne Studio Lighting */}
      <ambientLight intensity={1.15} color="#FFFBF2" />
      <hemisphereLight
        intensity={0.9}
        color="#FFF9ED"
        groundColor="#DDD2BE"
      />
      <directionalLight position={[5, 9, 8]} intensity={1.45} color="#FFF4DE" />
      <pointLight position={[-6, 4, 6]} intensity={0.8} color="#F2D8A8" />
      <pointLight
        ref={spotlightRef}
        position={[panOffset, 4.1, 4.5]}
        intensity={0.9}
        color="#FFF7E6"
      />

      <ArchitecturalGalleryHall totalWidth={totalWidth} />
      <SalonGoldMotes
        totalWidth={totalWidth}
        prefersReducedMotion={prefersReducedMotion}
      />

      {photos.map((photo, index) => (
        <FramedArtwork
          key={photo.id}
          photo={photo}
          index={index}
          layout={layouts[index]}
          isFocused={focusedIndex === index}
          anyFocused={focusedIndex !== null}
          onSelect={onSelectPhoto}
          prefersReducedMotion={prefersReducedMotion}
          isMobile={isMobile}
          placeholderTexture={placeholderTexture}
          shadowTexture={shadowTexture}
        />
      ))}

      <CameraRig
        layouts={layouts}
        focusedIndex={focusedIndex}
        panOffset={panOffset}
        panOffsetRef={panOffsetRef}
        spotlightRef={spotlightRef}
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
      />
    </Canvas>
  );
}
