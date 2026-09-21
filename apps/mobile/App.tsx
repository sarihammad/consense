import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { ClerkProvider, Show } from "@clerk/expo";
import {
  Lato_400Regular,
  Lato_700Bold,
  Lato_900Black,
  useFonts,
} from "@expo-google-fonts/lato";
import MainApp from "./src/screens/MainApp";
import MainAppWithAuth from "./src/screens/MainAppWithAuth";
import AuthScreen from "./src/screens/AuthScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import { tokenCache } from "./src/tokenCache";
import { CLERK_PUBLISHABLE_KEY } from "./src/config";
import { FONT } from "./src/theme";
import { ThemeProvider, useTheme } from "./src/ThemeContext";
import { ErrorBoundary } from "./src/ErrorBoundary";
import { BottomTabBar, type TabId } from "./src/components/BottomTabBar";
import { useMe } from "./src/useMe";

// Web's brand typeface is Lato (globals.css); this makes it the default for
// every <Text>/<TextInput> in the app without touching every style object —
// each screen's StyleSheet only needs to override fontFamily for bold/black.
// @ts-expect-error — defaultProps exists at runtime on RN's Text/TextInput.
Text.defaultProps = { ...Text.defaultProps, style: [{ fontFamily: FONT.regular }] };
// @ts-expect-error
TextInput.defaultProps = { ...TextInput.defaultProps, style: [{ fontFamily: FONT.regular }] };

/** The no-Clerk-configured path — anonymous session, no auth-gated features. */
function AnonymousApp() {
  const [tab, setTab] = useState<TabId>("ask");
  const { tier, tierLabel, credits, monthlyCredits, refresh } = useMe();
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === "ask" ? (
          <MainApp
            tier={tier}
            tierLabel={tierLabel}
            credits={credits}
            monthlyCredits={monthlyCredits}
            onRunSettled={refresh}
          />
        ) : (
          <HistoryScreen />
        )}
      </View>
      <BottomTabBar active={tab} onChange={setTab} showAccount={false} />
    </View>
  );
}

/**
 * With Clerk configured, sign-in is required (standard email/password plus
 * Google + Apple OAuth) and RevenueCat is tied to the signed-in user's id —
 * see MainAppWithAuth. Without Clerk keys set, the app runs directly against
 * the backend's anonymous-session fallback, exactly like before auth existed.
 */
export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}

function AppInner() {
  const [fontsLoaded] = useFonts({ Lato_400Regular, Lato_700Bold, Lato_900Black });
  const { colors } = useTheme();
  // Same background as every screen's root, so this reads as a blank instant
  // rather than a flash — fonts load in well under a second in practice.
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  if (!CLERK_PUBLISHABLE_KEY) {
    return (
      <ErrorBoundary>
        <AnonymousApp />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
        <Show when="signed-in">
          <MainAppWithAuth />
        </Show>
        <Show when="signed-out">
          <AuthScreen />
        </Show>
      </ClerkProvider>
    </ErrorBoundary>
  );
}
