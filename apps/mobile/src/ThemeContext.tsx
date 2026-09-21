import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DARK_COLORS, LIGHT_COLORS, type Colors } from "./theme";

export type ThemeMode = "dark" | "light";

const STORAGE_KEY = "consense:theme";

interface ThemeContextValue {
  mode: ThemeMode;
  colors: Colors;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Dark is the app's default — only an explicit saved "light" choice
 *  overrides it, same convention as the web app's toggle. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === "light") setMode("light");
      })
      .catch(() => {
        // Storage unavailable — just keep the default dark theme for this
        // session, same fallback behavior as tokenCache.ts elsewhere.
      });
  }, []);

  const toggle = () => {
    setMode((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
      return next;
    });
  };

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, colors: mode === "dark" ? DARK_COLORS : LIGHT_COLORS, toggle }),
    [mode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
