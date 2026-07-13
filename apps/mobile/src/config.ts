import { Platform } from "react-native";

/**
 * Base URL of the Consensus backend (the Next.js app's /api). On a simulator
 * localhost reaches your dev machine; on a physical device set
 * EXPO_PUBLIC_API_URL to your machine's LAN IP (e.g. http://192.168.1.20:3000).
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000");
