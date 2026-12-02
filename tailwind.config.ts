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
        canvas: "#F1F1EF",
        surface: "#FFFFFF",
        surface2: "#F7F7F5",
        line: "#E4E4E1",
        ink: {
          DEFAULT: "#161616",
          muted: "#5E5E5E",
          faint: "#6B6B6B",
        },
        brand: {
          50: "#E3F3F0",
          100: "#C7E9E3",
          200: "#96D6CC",
          300: "#5CBFAD",
          400: "#2AA991",
          500: "#14937D",
          600: "#0B7F70",
          700: "#096A5D",
          800: "#08554B",
          900: "#06453E",
        },
        warm: {
          50: "#FFF2ED",
          100: "#FFE0D3",
          200: "#FFC2AC",
          300: "#FF9B78",
          400: "#F8753F",
          500: "#F05A22",
          600: "#C64512",
          700: "#9C360E",
          800: "#792A0B",
          900: "#5C2008",
        },
        accent: {
          50: "#FFF9E6",
          100: "#FFF0BF",
          200: "#FFE27A",
          300: "#FFD020",
          400: "#F6BA08",
          500: "#D99A00",
          600: "#B47900",
          700: "#8A5A00",
          800: "#684400",
          900: "#4F3300",
        },
      },
      borderRadius: {
        card: "1rem",
        stage: "1.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(22,22,22,0.04), 0 8px 24px rgba(22,22,22,0.05)",
        lift: "0 2px 4px rgba(22,22,22,0.05), 0 16px 40px rgba(22,22,22,0.08)",
        stage:
          "0 28px 70px -28px rgba(22,22,22,0.16), 0 2px 8px rgba(22,22,22,0.04)",
        float: "0 18px 40px -16px rgba(22,22,22,0.20)",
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
