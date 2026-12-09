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
          50: "#EEF9FF",
          100: "#D6F0FF",
          200: "#AFE2FF",
          300: "#79CEFF",
          400: "#4BBBFF",
          500: "#29B0FF",
          600: "#156FA8",
          700: "#0F588A",
          800: "#0C456C",
          900: "#0A3452",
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
          50: "#FAFAFA",
          100: "#F2F2F2",
          200: "#E6E6E6",
          300: "#D6D6D6",
          400: "#C6C6C6",
          500: "#B7B7B7",
          600: "#9C9C9C",
          700: "#7F7F7F",
          800: "#626262",
          900: "#4A4A4A",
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
          "0 28px 70px -28px rgba(15,88,138,0.18), 0 2px 8px rgba(22,33,46,0.04)",
        float: "0 18px 40px -16px rgba(12,69,108,0.20)",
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
