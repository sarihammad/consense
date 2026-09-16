import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#f6f6fb",
          soft: "#ffffff",
          raised: "#f2f1f9",
          line: "#eceaf5",
          hover: "#ece9f9",
        },
        brand: {
          DEFAULT: "#6d5efc",
          soft: "#8b7dff",
          deep: "#4c3fd8",
          /** High-contrast brand accent for text/links on the light surfaces
           *  above — `soft` is tuned to pop against a near-black background
           *  and fails contrast on white. */
          text: "#5a4aef",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "ui-serif", "serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(109,94,252,0.15), 0 20px 60px -20px rgba(109,94,252,0.35)",
        card: "0 1px 2px rgba(32,32,74,0.04), 0 24px 48px -24px rgba(32,32,74,0.22)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.6" },
          "80%, 100%": { transform: "scale(2)", opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fade-in 0.6s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
