import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        canvas: "#F8FAFC",
        surface: "#FFFFFF",
        surface2: "#F2F6FA",
        line: "#DAE4EC",
        ink: {
          DEFAULT: "#16212E",
          muted: "#526073",
          faint: "#5F6D7C",
        },
        brand: {
          50: "#EAF3FB",
          100: "#D3E8F7",
          200: "#A9D3F0",
          300: "#73B5E4",
          400: "#3E93D2",
          500: "#1E77BC",
          600: "#1769B0",
          700: "#0D528E",
          800: "#0A477A",
          900: "#0A385E",
        },
        warm: {
          50: "#FFF9E8",
          100: "#FFF1C9",
          200: "#FCE29A",
          300: "#F5CE63",
          400: "#C99322",
          500: "#9C6B12",
          600: "#8A5A08",
          700: "#6D4606",
          800: "#543505",
          900: "#3F2804",
        },
        accent: {
          50: "#FFFBEE",
          100: "#FFF4CF",
          200: "#FFE9A3",
          300: "#F8D670",
          400: "#E3B744",
          500: "#B98D1C",
          600: "#8C690D",
          700: "#6D520A",
          800: "#54400A",
          900: "#403109",
        },
      },
      borderRadius: {
        card: "1rem",
        stage: "1.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(22,33,46,0.04), 0 8px 24px rgba(22,45,70,0.06)",
        lift: "0 2px 4px rgba(22,33,46,0.05), 0 16px 40px rgba(22,45,70,0.09)",
        stage:
          "0 28px 70px -28px rgba(13,82,142,0.18), 0 2px 8px rgba(22,33,46,0.04)",
        float: "0 18px 40px -16px rgba(10,71,122,0.20)",
      },
      keyframes: {
        "stage-in": {
          "0%": { opacity: "0", transform: "translateY(14px) scale(0.985)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.85)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateX(18px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "drawer-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "stage-in": "stage-in 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "pop-in": "pop-in 0.35s cubic-bezier(0.22,1,0.36,1) both",
        "slide-in": "slide-in 0.4s cubic-bezier(0.22,1,0.36,1) both",
        "drawer-in": "drawer-in 0.28s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.3s ease both",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
