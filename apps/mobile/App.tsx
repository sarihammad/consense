import { ClerkProvider, SignedIn, SignedOut } from "@clerk/clerk-expo";
import MainApp from "./src/screens/MainApp";
import MainAppWithAuth from "./src/screens/MainAppWithAuth";
import AuthScreen from "./src/screens/AuthScreen";
import { tokenCache } from "./src/tokenCache";
import { CLERK_PUBLISHABLE_KEY } from "./src/config";

/**
 * With Clerk configured, sign-in is required (standard email/password plus
 * Google + Apple OAuth) and RevenueCat is tied to the signed-in user's id —
 * see MainAppWithAuth. Without Clerk keys set, the app runs directly against
 * the backend's anonymous-session fallback, exactly like before auth existed.
 */
export default function App() {
  if (!CLERK_PUBLISHABLE_KEY) return <MainApp />;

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
