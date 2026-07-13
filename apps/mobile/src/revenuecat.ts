import { Platform } from "react-native";
import Purchases, { type PurchasesOffering } from "react-native-purchases";
import { REVENUECAT_ANDROID_KEY, REVENUECAT_IOS_KEY, revenueCatConfigured } from "./config";

/**
 * RevenueCat handles the App Store / Play Billing side of subscriptions. The
 * critical piece for combining it with the web's Stripe subscriptions
 * (VISION.md §5): appUserID is set to our OWN Clerk user id, not RevenueCat's
 * generated anonymous id. That makes RevenueCat's webhook events and this
 * app's user rows share one identity across both purchase rails, so the
 * backend can reconcile "did they pay via Stripe or via the App Store" into a
 * single effective tier without any separate account-linking step.
 */

let configured = false;

/** Call once, after Clerk confirms who's signed in. Safe to call repeatedly. */
export async function configureRevenueCat(appUserId: string): Promise<void> {
  if (!revenueCatConfigured()) return;
  const apiKey = Platform.OS === "ios" ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;
  if (!apiKey) return;

  if (!configured) {
    Purchases.configure({ apiKey, appUserID: appUserId });
    configured = true;
  } else {
    // Already configured (e.g. app relaunch) — make sure it's tied to this user.
    await Purchases.logIn(appUserId);
  }
}

export async function logOutRevenueCat(): Promise<void> {
  if (!configured) return;
  await Purchases.logOut().catch(() => {});
}

export async function getOffering(): Promise<PurchasesOffering | null> {
  if (!configured) return null;
  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export async function purchasePackage(pkg: Parameters<typeof Purchases.purchasePackage>[0]) {
  return Purchases.purchasePackage(pkg);
}
