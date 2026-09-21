import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // RGB-triplet CSS variables (see globals.css's :root / :root.dark) so
        // opacity modifiers like bg-ink-soft/80 keep working while the
        // underlying color swaps with the theme toggle.
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          soft: "rgb(var(--ink-soft) / <alpha-value>)",
          raised: "rgb(var(--ink-raised) / <alpha-value>)",
          line: "rgb(var(--ink-line) / <alpha-value>)",
          hover: "rgb(var(--ink-hover) / <alpha-value>)",
        },
        brand: {
          DEFAULT: "#6d5efc",
          soft: "#8b7dff",
          deep: "#4c3fd8",
          /** High-contrast brand accent for text/links — tuned per-theme via
           *  --brand-text since `soft` pops on dark but fails contrast on
           *  light, and vice versa for `deep`. */
          text: "rgb(var(--brand-text) / <alpha-value>)",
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
