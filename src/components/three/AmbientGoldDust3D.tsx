"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useExhibitionCapabilities } from "@/hooks/useExhibitionCapabilities";

function FloatingGoldParticles({ count = 48 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      spd[i] = 0.25 + Math.random() * 0.55;
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  const softCircleTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 244, 214, 1)");
    grad.addColorStop(0.45, "rgba(185, 154, 96, 0.7)");
    grad.addColorStop(1, "rgba(185, 154, 96, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      arr[i3 + 1] += delta * 0.14 * speeds[i];
      arr[i3] += Math.sin(t * 0.4 + i) * delta * 0.05;
      if (arr[i3 + 1] > 4.2) {
        arr[i3 + 1] = -4.2;
      }
    }
    attr.needsUpdate = true;

    pts.rotation.y = THREE.MathUtils.damp(
      pts.rotation.y,
      state.pointer.x * 0.12,
      3,
      delta
    );
    pts.rotation.x = THREE.MathUtils.damp(
      pts.rotation.x,
      -state.pointer.y * 0.08,
      3,
      delta
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        map={softCircleTexture || undefined}
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#E6C98B"
      />
    </points>
  );
}

function AmbientCanvasInner({ count }: { count: number }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 48 }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <FloatingGoldParticles count={count} />
    </Canvas>
  );
}

const LazyAmbientCanvas = dynamic(
  () => Promise.resolve(AmbientCanvasInner),
  { ssr: false }
);

export function AmbientGoldDust3D({
  count = 46,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  const { checked, webglSupported, prefersReducedMotion, isMobile } =
    useExhibitionCapabilities();

  if (!checked || !webglSupported || prefersReducedMotion || isMobile) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <LazyAmbientCanvas count={count} />
    </div>
  );
}
