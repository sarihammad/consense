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
