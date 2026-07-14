import { useState } from "react";
import { Modal } from "react-native";
import { ClerkProvider, SignedIn, SignedOut } from "@clerk/clerk-expo";
import MainApp from "./src/screens/MainApp";
import MainAppWithAuth from "./src/screens/MainAppWithAuth";
import AuthScreen from "./src/screens/AuthScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import { tokenCache } from "./src/tokenCache";
import { CLERK_PUBLISHABLE_KEY } from "./src/config";

/** The no-Clerk-configured path — anonymous session, no auth-gated features. */
function AnonymousApp() {
  const [showHistory, setShowHistory] = useState(false);
  return (
    <>
      <MainApp onHistoryPress={() => setShowHistory(true)} />
      <Modal visible={showHistory} animationType="slide" onRequestClose={() => setShowHistory(false)}>
        <HistoryScreen onClose={() => setShowHistory(false)} />
      </Modal>
    </>
  );
}

/**
 * With Clerk configured, sign-in is required (standard email/password plus
 * Google + Apple OAuth) and RevenueCat is tied to the signed-in user's id —
 * see MainAppWithAuth. Without Clerk keys set, the app runs directly against
 * the backend's anonymous-session fallback, exactly like before auth existed.
 */
export default function App() {
  if (!CLERK_PUBLISHABLE_KEY) return <AnonymousApp />;

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <SignedIn>
        <MainAppWithAuth />
      </SignedIn>
      <SignedOut>
        <AuthScreen />
      </SignedOut>
    </ClerkProvider>
  );
}
