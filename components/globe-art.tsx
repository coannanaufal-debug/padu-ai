import { useId } from "react";
import { LAND_PATHS } from "@/components/globe-land-paths";

/**
 * Globe ilustrasi berbasis SVG: garis pantai nyata (world-atlas, disederhanakan),
 * samudra bergradasi, grid tipis, dan pencahayaan lembut. Ilustratif — bukan
 * peta presisi.
 */
export function GlobeArt({
  size = 300,
  className = "",
  label,
}: {
  size?: number;
  className?: string;
  label?: string;
}) {
  // ID unik per instance agar gradien tidak bertabrakan saat globe dirender
  // lebih dari sekali (desktop + mobile).
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${name}-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <defs>
        <radialGradient id={id("ocean")} cx="38%" cy="26%" r="82%">
          <stop offset="0%" stopColor="#EAF4FC" />
          <stop offset="32%" stopColor="#BBDDF4" />
          <stop offset="68%" stopColor="#6BAEDC" />
          <stop offset="100%" stopColor="#0A477A" />
        </radialGradient>
        <linearGradient id={id("land")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF2" />
          <stop offset="100%" stopColor="#F3E3A8" />
        </linearGradient>
        <radialGradient id={id("light")} cx="36%" cy="20%" r="62%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.40)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <radialGradient id={id("shade")} cx="50%" cy="108%" r="62%">
          <stop offset="0%" stopColor="rgba(10,56,94,0.38)" />
          <stop offset="100%" stopColor="rgba(10,56,94,0)" />
        </radialGradient>
        <radialGradient id={id("halo")} cx="50%" cy="50%" r="50%">
          <stop offset="62%" stopColor="rgba(115,181,228,0.16)" />
          <stop offset="100%" stopColor="rgba(115,181,228,0)" />
        </radialGradient>
        <clipPath id={id("clip")}>
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>

      <circle cx="50" cy="50" r="50" fill={`url(#${id("halo")})`} />
      <circle cx="50" cy="50" r="44" fill={`url(#${id("ocean")})`} />

      <g clipPath={`url(#${id("clip")})`}>
        {/*
          Daratan berputar: dua salinan berdampingan digeser horizontal
          sehingga loop-nya mulus tanpa jeda. Dimatikan otomatis saat
          prefers-reduced-motion (lihat globals.css).
        */}
        <g className="globe-spin">
          <g
            fill={`url(#${id("land")})`}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="0.3"
            strokeLinejoin="round"
          >
            {LAND_PATHS.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          <g
            transform="translate(100 0)"
            fill={`url(#${id("land")})`}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="0.3"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {LAND_PATHS.map((d, i) => (
              <path key={`dup-${i}`} d={d} />
            ))}
          </g>
        </g>

        <g stroke="rgba(255,255,255,0.16)" strokeWidth="0.22">
          {[12.5, 25, 37.5, 50, 62.5, 75, 87.5].map((v) => (
            <line key={`v${v}`} x1={v} y1="0" x2={v} y2="100" />
          ))}
          {[12.5, 25, 37.5, 50, 62.5, 75, 87.5].map((v) => (
            <line key={`h${v}`} x1="0" y1={v} x2="100" y2={v} />
          ))}
        </g>

        <circle cx="50" cy="50" r="44" fill={`url(#${id("light")})`} />
        <circle cx="50" cy="50" r="44" fill={`url(#${id("shade")})`} />
      </g>

      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.5"
      />
    </svg>
  );
}
