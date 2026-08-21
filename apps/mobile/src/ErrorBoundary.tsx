import { Component, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FONT } from "./theme";

/**
 * Without this, an uncaught render error in a release build shows the OS's
 * generic native crash UI with no way back in — the app just dies. In dev
 * this never fires (Expo's own red-screen overlay intercepts first); it only
 * matters for what a real user sees in production.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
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
            Close and reopen Consense — your questions and account are unaffected.
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0b0d12",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  title: { color: "#e7e9ee", fontSize: 18, fontFamily: FONT.bold, textAlign: "center" },
  body: {
    color: "#94a3b8",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});
