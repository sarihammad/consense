export type ThemeName = "dark" | "light";

export const THEME_STORAGE_KEY = "consense:theme";
/** Dark is the product's default look (see ThemeToggle) — only an explicit
 *  saved "light" choice overrides it. */
export const DEFAULT_THEME: ThemeName = "dark";

/**
 * Source for the blocking inline <script> in layout.tsx's <head>. Runs
 * before first paint so the page never flashes the wrong theme: reads the
 * saved preference (defaulting to dark) and applies the `dark` class
 * immediately, the same class Tailwind's `dark:` variant and globals.css's
 * `:root.dark` both key off.
 */
export function themeInitScript(): string {
  return `(function(){try{var t=localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY
  )});if(t!=="light"){document.documentElement.classList.add("dark");}}catch(e){document.documentElement.classList.add("dark");}})();`;
}
