/**
 * The web app's brand typeface is Lato (see apps/web/src/app/globals.css).
 * React Native ignores numeric `fontWeight` once a custom `fontFamily` is
 * set — each weight is its own font file — so every style that used to say
 * fontWeight: "600"/"700"/"800" now picks the matching Lato file instead.
 * Lato only ships 400/700/900, so "600" collapses onto Bold.
 */
export const FONT = {
  regular: "Lato_400Regular",
  bold: "Lato_700Bold",
  black: "Lato_900Black",
} as const;

export const RADIUS = { sm: 10, md: 14, lg: 18, xl: 22, pill: 999 } as const;
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

/** A soft, consistent card shadow — same for both themes since a shadow's
 *  own color is always dark regardless of what's under it; it's just much
 *  less visible against a dark surface, which is expected. */
export const CARD_SHADOW = {
  shadowColor: "#000000",
  shadowOpacity: 0.12,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

export interface Colors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;

  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textOnBrand: string;

  brand: string;
  brandStrong: string;
  brandSoft: string;
  brandText: string;

  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;

  shadow: string;
}

/**
 * Dark is the app's default theme (see ThemeContext) — this is the original
 * palette the app shipped with. Light is the alternate, opt-in look built
 * later; both share the same card-based layout (ConfidenceRing, ModelAvatar,
 * colored section badges), just retinted.
 */
export const DARK_COLORS: Colors = {
  bg: "#0b0d12",
  surface: "#12151d",
  surfaceAlt: "#171b26",
  border: "#1e222c",
  borderStrong: "#2a2f3d",

  textPrimary: "#e7e9ee",
  textSecondary: "#94a3b8",
  textTertiary: "#64748b",
  textOnBrand: "#ffffff",

  brand: "#6d5efc",
  brandStrong: "#7c6ef8",
  brandSoft: "rgba(109,94,252,0.15)",
  brandText: "#8b7dff",

  success: "#34d399",
  successSoft: "rgba(52,211,153,0.15)",
  warning: "#fbbf24",
  warningSoft: "rgba(251,191,36,0.15)",
  danger: "#f43f5e",
  dangerSoft: "rgba(244,63,94,0.15)",
  info: "#38bdf8",
  infoSoft: "rgba(56,189,248,0.15)",

  shadow: "#000000",
};

export const LIGHT_COLORS: Colors = {
  bg: "#f6f6fb",
  surface: "#ffffff",
  surfaceAlt: "#f2f1f9",
  border: "#eceaf5",
  borderStrong: "#dedcee",

  textPrimary: "#14141f",
  textSecondary: "#6b6b7c",
  textTertiary: "#9b9baa",
  textOnBrand: "#ffffff",

  brand: "#6d5efc",
  brandStrong: "#5a4aef",
  brandSoft: "#efecff",
  brandText: "#5a4aef",

  success: "#17a367",
  successSoft: "#e6f7ee",
  warning: "#d97a0a",
  warningSoft: "#fdf1e0",
  danger: "#e0405f",
  dangerSoft: "#fceef1",
  info: "#0e9bd6",
  infoSoft: "#e5f6fc",

  shadow: "#20204a",
};
