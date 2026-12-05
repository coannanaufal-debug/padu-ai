"use client";

import { useEffect, useState } from "react";
import { GlobeArt } from "./globe-art";

export interface HeroCard {
  title: string;
  country: string;
  flag: string;
  status: "Layak" | "Perlu dilengkapi";
}

/**
 * Visual hero sesuai referensi: bola dunia ilustrasi dengan kartu peluang
 * mengambang di sekelilingnya, baik di desktop maupun di layar sempit.
 * Di mobile kartu dipadatkan dan ditempatkan di sudut-sudut globe agar
 * tengah bola tetap terlihat. Tanpa WebGL: ringan dan tidak memotong bola.
 */
export function HeroVisual({
  cards,
  poster,
}: {
  cards: HeroCard[];
  poster?: React.ReactNode;
}) {
  const [size, setSize] = useState(320);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setSize(w < 380 ? 216 : w < 640 ? 258 : w < 1024 ? 296 : 340);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const spots = [
    "lg:left-0 lg:top-0 -rotate-2",
    "lg:right-0 lg:top-12 rotate-1",
    "lg:left-1 lg:bottom-14 rotate-1",
    "lg:right-1 lg:bottom-0 -rotate-1",
  ];

  // Mobile: empat sudut di sekitar globe; tengah bola sengaja dikosongkan.
  const mobileSpots = [
    "left-2 top-1 -rotate-2",
    "right-2 top-7 rotate-2",
    "left-2 bottom-7 rotate-1",
    "right-2 bottom-1 -rotate-1",
  ];

  return (
    <div className="relative">
      {/* desktop: globe + kartu mengambang */}
      <div className="relative hidden lg:block lg:h-[470px]">
        <div className="absolute inset-0 flex items-center justify-center">
          <GlobeArt
            size={size}
            label="Ilustrasi bola dunia: peluang beasiswa lintas negara"
            className="drop-shadow-[0_22px_48px_rgba(4,69,59,0.22)]"
          />
        </div>
        {cards.slice(0, 4).map((card, i) => (
          <div
            key={card.title}
            className={`absolute w-[46%] max-w-[230px] rounded-2xl border border-line bg-surface p-3.5 shadow-float ${spots[i]}`}
            style={{ animationDelay: `${120 + i * 90}ms` }}
          >
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-lg leading-none">
                {card.flag}
              </span>
              <p className="truncate font-display text-sm font-bold text-ink">
                {card.title}
              </p>
            </div>
            <p className="mt-1 truncate text-xs text-ink-faint">{card.country}</p>
            <p
              className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                card.status === "Layak"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-orange-50 text-orange-700"
              }`}
            >
              {card.status}
            </p>
          </div>
        ))}
      </div>

      {/* mobile: kartu mengambang di sudut-sudut globe */}
      <div
        className="relative mx-auto w-full max-w-[520px] lg:hidden"
        style={{ height: size + 76 }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <GlobeArt
            size={size}
            label="Ilustrasi bola dunia: peluang beasiswa lintas negara"
            className="drop-shadow-[0_18px_38px_rgba(4,69,59,0.2)]"
          />
        </div>
        <ul className="absolute inset-0 z-10">
          {cards.slice(0, 4).map((card, i) => (
            <li
              key={card.title}
              className={`absolute w-[132px] rounded-xl border border-line bg-surface p-2 shadow-float sm:w-[150px] ${mobileSpots[i]}`}
            >
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true" className="text-sm leading-none">
                  {card.flag}
                </span>
                <p className="min-w-0 flex-1 truncate font-display text-[11px] font-bold leading-4 text-ink sm:text-xs">
                  {card.title}
                </p>
              </div>
              <p className="mt-1 truncate text-[10px] leading-3 text-ink-faint">
                {card.country}
              </p>
              <span
                className={`mt-1 inline-flex max-w-full whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-tight ${
                  card.status === "Layak"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-orange-50 text-orange-700"
                }`}
              >
                {card.status}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {poster}
    </div>
  );
}
