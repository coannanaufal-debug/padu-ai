"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroScene = dynamic(() => import("./hero-3d-scene"), {
  ssr: false,
  loading: () => null,
});

export function Hero3DClient({ poster }: { poster: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallScreen = window.matchMedia("(max-width: 767px)");

    const update = () => {
      setEnabled(!reduceMotion.matches);
      setCompact(smallScreen.matches);
    };

    update();
    reduceMotion.addEventListener("change", update);
    smallScreen.addEventListener("change", update);
    return () => {
      reduceMotion.removeEventListener("change", update);
      smallScreen.removeEventListener("change", update);
    };
  }, []);

  if (!enabled) return <>{poster}</>;

  return (
    <div
      className="hero-3d-canvas relative h-[360px] w-full min-w-0 sm:h-[430px] lg:h-[470px]"
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-stage"
        style={{
          background:
            "radial-gradient(ellipse 55% 55% at 55% 35%, rgba(11,127,112,0.14), transparent), radial-gradient(ellipse 40% 40% at 80% 80%, rgba(240,90,34,0.10), transparent)",
        }}
        aria-hidden="true"
      />
      <HeroScene compact={compact} />
    </div>
  );
}
