"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type GlobeProps = {
  radius?: number;
  compact?: boolean;
  position?: [number, number, number];
  /** Follow pointer to add subtle depth parallax. */
  interactive?: boolean;
};

const WATER = "#0E9F86";
const WATER_LIGHT = "#23C2A0";
const LAND = "#EAF7EF";
const LAND_EDGE = "#FFFFFF";
const GRID = "#D4F0E3";

function makeGlobeTexture(compact: boolean): THREE.Texture | null {
  const width = compact ? 512 : 1024;
  const height = compact ? 256 : 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Ocean gradient (stylized, not real geospatial data).
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, WATER_LIGHT);
  grad.addColorStop(0.5, WATER);
  grad.addColorStop(1, "#0B8571");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Simplified landmasses (illustrative shapes; no factual map claim).
  const landBlobs: Array<[number, number, number, number]> = [
    [0.2, 0.42, 0.1, 0.16],
    [0.24, 0.58, 0.07, 0.13],
    [0.52, 0.4, 0.12, 0.18],
    [0.56, 0.58, 0.09, 0.15],
    [0.74, 0.45, 0.14, 0.2],
    [0.82, 0.72, 0.06, 0.1],
    [0.34, 0.3, 0.05, 0.07],
  ];

  ctx.fillStyle = LAND;
  ctx.strokeStyle = LAND_EDGE;
  ctx.lineWidth = Math.max(2, width * 0.003);
  for (const [cx, cy, rx, ry] of landBlobs) {
    ctx.beginPath();
    ctx.ellipse(cx * width, cy * height, rx * width, ry * height, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Light latitude / longitude grid lines.
  ctx.strokeStyle = GRID;
  ctx.lineWidth = Math.max(1, width * 0.0012);
  ctx.globalAlpha = 0.5;
  const lines = compact ? 12 : 16;
  for (let i = 1; i < lines; i += 1) {
    const x = (i / lines) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  const latLines = compact ? 6 : 8;
  for (let i = 1; i < latLines; i += 1) {
    const y = (i / latLines) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = compact ? 2 : 4;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function Globe({
  radius = 1.35,
  compact = false,
  position = [0, -0.15, -0.85],
  interactive = true,
}: GlobeProps) {
  const spinRef = useRef<THREE.Group>(null);
  const parallaxRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => makeGlobeTexture(compact), [compact]);

  const segments = compact ? 32 : 64;

  useFrame((state, delta) => {
    if (spinRef.current) {
      spinRef.current.rotation.y += delta * (compact ? 0.12 : 0.16);
    }
    if (parallaxRef.current && interactive && !compact) {
      const { x, y } = state.pointer;
      const targetX = THREE.MathUtils.lerp(parallaxRef.current.rotation.x, -y * 0.06, 0.04);
      const targetY = THREE.MathUtils.lerp(parallaxRef.current.rotation.y, x * 0.06, 0.04);
      parallaxRef.current.rotation.x = targetX;
      parallaxRef.current.rotation.y = targetY;
    }
  });

  return (
    <group ref={parallaxRef} position={position}>
      {/* soft glow base */}
      <mesh>
        <sphereGeometry args={[radius * 1.02, segments, segments]} />
        <meshBasicMaterial color="#D9F5EC" transparent opacity={0.18} />
      </mesh>

      <group ref={spinRef} rotation={[0.18, 0, 0.05]}>
        <mesh>
          <sphereGeometry args={[radius, segments, segments]} />
          <meshStandardMaterial
            map={texture ?? undefined}
            color={texture ? "#FFFFFF" : WATER}
            roughness={0.82}
            metalness={0.02}
          />
        </mesh>

        {/* rim light ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 1.001, radius * 0.012, 8, compact ? 64 : 128]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.22} />
        </mesh>
      </group>

      {/* orbit ring (static tilt) */}
      <mesh rotation={[Math.PI / 2.4, 0.15, 0]}>
        <torusGeometry args={[radius * 1.34, radius * 0.006, 8, compact ? 80 : 160]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}
