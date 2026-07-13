import { Platform } from "react-native";

/**
 * Base URL of the Consensus backend (the Next.js app's /api). On a simulator
 * localhost reaches your dev machine; on a physical device set
 * EXPO_PUBLIC_API_URL to your machine's LAN IP (e.g. http://192.168.1.20:3000).
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000");

/**
 * Clerk publishable key. Must be the SAME Clerk instance as the web backend's
 * CLERK_SECRET_KEY (see apps/web/.env.local) — they're two keys for one
 * project. Leave unset to run the app without auth, matching the backend's
 * own anonymous-session fallback when it has no Clerk keys either.
 */
export const CLERK_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

/** RevenueCat public SDK keys (safe to embed in the client, unlike the secret API key). */
export const REVENUECAT_IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
export const REVENUECAT_ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;

export function revenueCatConfigured(): boolean {
  return Boolean(
    Platform.OS === "ios" ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY
  );
}
