"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, useCursor } from "@react-three/drei";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import * as THREE from "three";
import type { Group } from "three";
import { Globe } from "./globe-3d";

gsap.registerPlugin(useGSAP);

type CardData = {
  title: string;
  flag: string;
  status: "Layak" | "Perlu dilengkapi";
  date: string;
  position: [number, number, number];
  rotation: [number, number, number];
  speed: number;
};

const cards: CardData[] = [
  {
    title: "GKS 2027",
    flag: "🇰🇷",
    status: "Layak",
    date: "15 Mar 2027",
    position: [-0.78, 0.45, 0],
    rotation: [0, 0.12, -0.05],
    speed: 1.05,
  },
  {
    title: "IISMA 2027",
    flag: "🌏",
    status: "Perlu dilengkapi",
    date: "15 Jan 2027",
    position: [0.12, 0.78, 0.32],
    rotation: [0, -0.04, 0.03],
    speed: 0.85,
  },
  {
    title: "Stipendium Hungaricum",
    flag: "🇭🇺",
    status: "Layak",
    date: "15 Jan 2027",
    position: [0.82, -0.02, -0.12],
    rotation: [0, -0.12, 0.05],
    speed: 1.2,
  },
  {
    title: "Global UGRAD 2027",
    flag: "🇺🇸",
    status: "Layak",
    date: "28 Feb 2027",
    position: [-0.12, -0.78, 0.2],
    rotation: [0, 0.03, -0.03],
    speed: 0.95,
  },
];

function makeCardTexture(card: CardData) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 640, 400);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 640, 400);

  ctx.fillStyle = "#161616";
  ctx.font = "700 46px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(card.flag, 40, 78);

  ctx.font = "700 40px 'Plus Jakarta Sans', Inter, sans-serif";
  const title = card.title.length > 20 ? `${card.title.slice(0, 18)}…` : card.title;
  ctx.fillText(title, 40, 190);

  ctx.fillStyle = "#6B6B6B";
  ctx.font = "600 26px Inter, sans-serif";
  ctx.fillText(card.date, 40, 250);

  const label = card.status;
  ctx.font = "700 24px Inter, sans-serif";
  const width = ctx.measureText(label).width + 44;
  ctx.fillStyle = card.status === "Layak" ? "#ECFDF5" : "#FFF2ED";
  ctx.beginPath();
  ctx.roundRect(40, 300, width, 52, 26);
  ctx.fill();
  ctx.fillStyle = card.status === "Layak" ? "#047857" : "#9C360E";
  ctx.fillText(label, 62, 335);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function ProgramCard({
  card,
  index,
  compact = false,
}: {
  card: CardData;
  index: number;
  compact?: boolean;
}) {
  const ref = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useMemo(() => makeCardTexture(card), [card]);
  useCursor(hovered);

  useGSAP(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current.position,
      { y: card.position[1] + 0.7 },
      {
        y: card.position[1],
        duration: 0.9,
        delay: 0.15 + index * 0.11,
        ease: "power3.out",
      },
    );
    gsap.fromTo(
      ref.current.scale,
      { x: 0.86, y: 0.86, z: 0.86 },
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.9,
        delay: 0.15 + index * 0.11,
        ease: "power3.out",
      },
    );
  }, { dependencies: [index] });

  return (
    <Float
      speed={card.speed}
      rotationIntensity={0.12}
      floatIntensity={0.45}
      floatingRange={[-0.07, 0.07]}
    >
      <group
        ref={ref}
        position={card.position}
        rotation={card.rotation}
        scale={compact ? 0.8 : 1}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox args={[1.8, 1.13, 0.07]} radius={0.1} smoothness={4}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.78} metalness={0.03} />
        </RoundedBox>
        <mesh position={[0, 0, 0.041]}>
          <planeGeometry args={[1.75, 1.1]} />
          <meshBasicMaterial map={texture ?? undefined} transparent toneMapped={false} />
        </mesh>
      </group>
    </Float>
  );
}

function SceneContent({ compact = false }: { compact?: boolean }) {
  const root = useRef<Group>(null);

  useFrame(({ pointer }) => {
    if (!root.current) return;
    root.current.rotation.y = THREE.MathUtils.lerp(
      root.current.rotation.y,
      pointer.x * (compact ? 0 : 0.16),
      0.04,
    );
    root.current.rotation.x = THREE.MathUtils.lerp(
      root.current.rotation.x,
      -pointer.y * (compact ? 0 : 0.1),
      0.04,
    );
  });

  const visibleCards = compact ? cards.slice(0, 3) : cards;

  return (
    <>
      <Globe
        compact={compact}
        radius={compact ? 1.12 : 1.35}
        position={compact ? [0, -0.12, -1.05] : [0, -0.15, -0.85]}
        interactive={!compact}
      />
      <group ref={root}>
        {visibleCards.map((card, index) => (
          <ProgramCard
            key={card.title}
            card={card}
            index={index}
            compact={compact}
          />
        ))}
      </group>
    </>
  );
}

export default function Hero3DScene({ compact = false }: { compact?: boolean }) {
  return (
    <Canvas
      dpr={compact ? [1, 1] : [1, 1.5]}
      frameloop="always"
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, compact ? 5.0 : 4.6], fov: 45 }}
      fallback={<div className="h-full w-full" aria-hidden="true" />}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 4, 5]} intensity={2.1} />
      <pointLight position={[-4, -2, 3]} intensity={18} color="#F05A22" />
      <SceneContent compact={compact} />
    </Canvas>
  );
}
