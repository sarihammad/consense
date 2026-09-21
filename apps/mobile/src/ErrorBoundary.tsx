import { Component, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { DARK_COLORS, FONT } from "./theme";

// Deliberately uses the fixed dark palette rather than useTheme() — a class
// component can't use hooks, and an error boundary should have as few
// dependencies on the rest of the app's state as possible (if ThemeContext
// itself were what crashed, a theme-aware fallback would break too).

/**
 * Without this, an uncaught render error in a release build shows the OS's
 * generic native crash UI with no way back in — the app just dies. In dev
 * this never fires (Expo's own red-screen overlay intercepts first); it only
 * matters for what a real user sees in production.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean; message: string }> {
  state = { crashed: false, message: "" };

  static getDerivedStateFromError(error: unknown) {
    return { crashed: true, message: String((error as Error)?.message ?? error).slice(0, 300) };
  }

  componentDidCatch(error: unknown) {
    console.error("Uncaught render error:", error);
  }

  render() {
    if (this.state.crashed) {
      return (
        <View style={s.root}>
          <Text style={s.title}>Something went wrong.</Text>
          <Text style={s.body}>
            Close and reopen Consense; your questions and account are unaffected.
          </Text>
          <Text style={s.detail}>{this.state.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: DARK_COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  title: { color: DARK_COLORS.textPrimary, fontSize: 18, fontFamily: FONT.bold, textAlign: "center" },
  detail: { color: DARK_COLORS.textTertiary, fontSize: 11, textAlign: "center", marginTop: 16 },
  body: {
    color: DARK_COLORS.textSecondary,
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});
