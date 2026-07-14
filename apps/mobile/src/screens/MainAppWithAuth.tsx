import { useEffect, useState } from "react";
import { Modal } from "react-native";
import { useAuth, useUser } from "@clerk/clerk-expo";
import MainApp from "./MainApp";
import Paywall from "./Paywall";
import HistoryScreen from "./HistoryScreen";
import { configureRevenueCat, logOutRevenueCat } from "../revenuecat";

/**
 * Only ever mounted inside <ClerkProvider><SignedIn> (see App.tsx) — mirrors
 * the web app's AuthControls.tsx pattern so Clerk hooks are never called
 * without a provider in the tree.
 */
export default function MainAppWithAuth() {
  const { getToken, signOut } = useAuth();
  const { user } = useUser();
  const [showPaywall, setShowPaywall] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    // RevenueCat's appUserID = our own Clerk user id, so mobile IAP and any
    // web Stripe subscription reconcile to the same account server-side.
    if (user?.id) configureRevenueCat(user.id);
  }, [user?.id]);

  const handleSignOut = async () => {
    await logOutRevenueCat();
    await signOut();
  };

  return (
    <>
      <MainApp
        getToken={() => getToken()}
        onUpgradePress={() => setShowPaywall(true)}
        onSignOutPress={handleSignOut}
        onHistoryPress={() => setShowHistory(true)}
      />
      <Modal visible={showPaywall} animationType="slide" onRequestClose={() => setShowPaywall(false)}>
        <Paywall getToken={() => getToken()} onClose={() => setShowPaywall(false)} />
      </Modal>
      <Modal visible={showHistory} animationType="slide" onRequestClose={() => setShowHistory(false)}>
        <HistoryScreen getToken={() => getToken()} onClose={() => setShowHistory(false)} />
      </Modal>
    </>
  );
}
