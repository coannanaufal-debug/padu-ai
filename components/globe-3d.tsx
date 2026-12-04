"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { feature } from "topojson-client";
import landTopology from "world-atlas/land-110m.json";

type GlobeProps = {
  radius?: number;
  compact?: boolean;
  position?: [number, number, number];
  /** Follow pointer to add subtle depth parallax. */
  interactive?: boolean;
};

const OCEAN_TOP = "#2FC4A6";
const OCEAN_MID = "#0E9F86";
const OCEAN_BOTTOM = "#07584B";
const LAND = "#D7F5E6";
const LAND_EDGE = "rgba(255,255,255,0.7)";
const GRID = "rgba(214,247,234,0.22)";

type Ring = number[][];

// Geometri daratan diproses sekali (110m, ringan) lalu dipakai untuk tekstur.
let cachedRings: Ring[] | null = null;
function getLandRings(): Ring[] {
  if (cachedRings) return cachedRings;
  const topo = landTopology as unknown as Parameters<typeof feature>[0] & {
    objects: { land: object };
  };
  const geo = feature(topo, topo.objects.land as never) as unknown as {
    type: string;
    geometry?: { type: string; coordinates: unknown };
    features?: Array<{ geometry: { type: string; coordinates: unknown } }>;
  };
  const geoms = geo.features
    ? geo.features.map((f) => f.geometry)
    : geo.geometry
      ? [geo.geometry]
      : [];
  const rings: Ring[] = [];
  for (const g of geoms) {
    const polys = g.type === "MultiPolygon"
      ? (g.coordinates as number[][][][])
      : [g.coordinates as number[][][]];
    for (const poly of polys) {
      for (const ring of poly) rings.push(ring);
    }
  }
  cachedRings = rings;
  return rings;
}

function makeGlobeTexture(compact: boolean): THREE.Texture | null {
  const width = compact ? 1024 : 2048;
  const height = width / 2;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Ocean: soft vertical gradient, darker toward the south pole.
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, OCEAN_TOP);
  grad.addColorStop(0.5, OCEAN_MID);
  grad.addColorStop(1, OCEAN_BOTTOM);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Graticule: latitude / longitude lines every 15 degrees.
  ctx.strokeStyle = GRID;
  ctx.lineWidth = Math.max(1, width / 1024);
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Real landmasses projected from lon/lat (equirectangular).
  const project = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];
  const rings = getLandRings();
  ctx.beginPath();
  for (const ring of rings) {
    let prevLon = ring[0][0];
    ring.forEach(([lon, lat], i) => {
      // Skip segments that cross the antimeridian (avoids streaks across the map).
      const [x, y] = project(lon, lat);
      if (i === 0 || Math.abs(lon - prevLon) > 180) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      prevLon = lon;
    });
    ctx.closePath();
  }
  ctx.fillStyle = LAND;
  ctx.fill("nonzero");
  ctx.strokeStyle = LAND_EDGE;
  ctx.lineWidth = Math.max(1, width / 900);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = compact ? 2 : 8;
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
  const orbitDotRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => makeGlobeTexture(compact), [compact]);

  const segments = compact ? 48 : 96;

  useFrame((state, delta) => {
    if (spinRef.current) {
      spinRef.current.rotation.y += delta * (compact ? 0.08 : 0.1);
    }
    if (orbitDotRef.current) {
      orbitDotRef.current.rotation.z += delta * (compact ? 0.18 : 0.22);
    }
    if (parallaxRef.current && interactive && !compact) {
      const { x, y } = state.pointer;
      parallaxRef.current.rotation.x = THREE.MathUtils.lerp(
        parallaxRef.current.rotation.x,
        -y * 0.05,
        0.04,
      );
      parallaxRef.current.rotation.y = THREE.MathUtils.lerp(
        parallaxRef.current.rotation.y,
        x * 0.05,
        0.04,
      );
    }
  });

  return (
    <group ref={parallaxRef} position={position}>
      {/* soft halo behind the globe */}
      <mesh>
        <sphereGeometry args={[radius * 1.06, segments, segments]} />
        <meshBasicMaterial color="#BDEBDD" transparent opacity={0.12} depthWrite={false} />
      </mesh>

      <group ref={spinRef} rotation={[0.32, -Math.PI / 2, 0.12]}>
        <mesh>
          <sphereGeometry args={[radius, segments, segments]} />
          <meshStandardMaterial
            map={texture ?? undefined}
            color={texture ? "#FFFFFF" : OCEAN_MID}
            roughness={0.62}
            metalness={0}
          />
        </mesh>
      </group>

      {/* orbit ring with a travelling marker */}
      <group rotation={[Math.PI / 2.6, 0.18, 0.1]}>
        <mesh>
          <torusGeometry args={[radius * 1.32, radius * 0.007, 8, compact ? 96 : 192]} />
          <meshBasicMaterial color="#CFF3E5" transparent opacity={0.7} />
        </mesh>
        {!compact && (
          <group ref={orbitDotRef}>
            <mesh position={[radius * 1.32, 0, 0]}>
              <sphereGeometry args={[radius * 0.028, 16, 16]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>
        )}
      </group>

      {/* faint outer ring for depth */}
      <mesh rotation={[Math.PI / 2.1, -0.2, 0.1]}>
        <torusGeometry args={[radius * 1.62, radius * 0.003, 8, compact ? 80 : 160]} />
        <meshBasicMaterial color="#B8E6D4" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}
