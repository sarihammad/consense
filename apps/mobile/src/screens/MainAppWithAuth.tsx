import { useEffect, useState } from "react";
import { Modal, View } from "react-native";
import { useAuth, useUser } from "@clerk/clerk-expo";
import MainApp from "./MainApp";
import Paywall from "./Paywall";
import HistoryScreen from "./HistoryScreen";
import AccountScreen from "./AccountScreen";
import { configureRevenueCat, logOutRevenueCat } from "../revenuecat";
import { useMe } from "../useMe";
import { BottomTabBar, type TabId } from "../components/BottomTabBar";

/**
 * Only ever mounted inside <ClerkProvider><SignedIn> (see App.tsx) — mirrors
 * the web app's AuthControls.tsx pattern so Clerk hooks are never called
 * without a provider in the tree.
 */
export default function MainAppWithAuth() {
  const { getToken, signOut } = useAuth();
  const { user } = useUser();
  const [tab, setTab] = useState<TabId>("ask");
  const [showPaywall, setShowPaywall] = useState(false);
  const getTok = () => getToken();
  const { tier, tierLabel, credits, monthlyCredits, refresh } = useMe(getTok);

  useEffect(() => {
    // RevenueCat's appUserID = our own Clerk user id, so mobile IAP and any
    // web Stripe subscription reconcile to the same account server-side.
    if (user?.id) configureRevenueCat(user.id);
  }, [user?.id]);

  const handleSignOut = async () => {
    await logOutRevenueCat();
    await signOut();
  };

  const openPaywall = () => setShowPaywall(true);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === "ask" && (
          <MainApp
            getToken={getTok}
            onUpgradePress={openPaywall}
            signedIn
            tier={tier}
            tierLabel={tierLabel}
            credits={credits}
            monthlyCredits={monthlyCredits}
            onRunSettled={refresh}
          />
        )}
        {tab === "history" && <HistoryScreen getToken={getTok} tier={tier} />}
        {tab === "account" && (
          <AccountScreen
            tier={tier}
            tierLabel={tierLabel}
            credits={credits}
            monthlyCredits={monthlyCredits}
            onUpgradePress={openPaywall}
            onSignOutPress={handleSignOut}
          />
        )}
      </View>
      <BottomTabBar active={tab} onChange={setTab} showAccount />
      <Modal visible={showPaywall} animationType="slide" onRequestClose={() => setShowPaywall(false)}>
        <Paywall
          getToken={getTok}
          onClose={() => {
            setShowPaywall(false);
            refresh();
          }}
        />
      </Modal>
    </View>
  );
}
