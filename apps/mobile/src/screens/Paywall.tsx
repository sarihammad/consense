import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { PurchasesOffering, PurchasesPackage } from "react-native-purchases";
import { TIERS } from "@consense/core";
import { getOffering, purchasePackage } from "../revenuecat";
import { revenueCatConfigured } from "../config";
import { API_BASE_URL } from "../config";
import { FONT } from "../theme";

export default function Paywall({
  getToken,
  onClose,
}: {
  getToken?: () => Promise<string | null>;
  onClose: () => void;
}) {
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOffering()
      .then(setOffering)
      .finally(() => setLoading(false));
  }, []);

  const buy = async (pkg: PurchasesPackage) => {
    setBusy(pkg.identifier);
    setError(null);
    try {
      await purchasePackage(pkg);
      // Confirm server-side (never trust the client alone) then let the
      // effective tier take hold before returning to the app.
      const token = await getToken?.();
      await fetch(`${API_BASE_URL}/api/billing/sync-revenuecat`, {
        method: "POST",
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      onClose();
    } catch (e: any) {
      if (!e?.userCancelled) setError(e?.message ?? "Purchase failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={s.root}>
      <TouchableOpacity onPress={onClose} style={s.closeBtn}>
        <Text style={s.closeText}>✕</Text>
      </TouchableOpacity>

      <Text style={s.title}>Unlock every mode</Text>
      <Text style={s.subtitle}>
        Debate, Judge, and Advisory Board — plus unlimited verdicts and a custom model panel.
      </Text>

      {!revenueCatConfigured() ? (
        <View style={s.card}>
          <Text style={s.notice}>
            RevenueCat isn't configured for this build. Upgrade from the web app at your
            Consense URL → Pricing, or set EXPO_PUBLIC_REVENUECAT_*_KEY to enable in-app
            purchases here.
          </Text>
        </View>
      ) : loading ? (
        <ActivityIndicator color="#8b7dff" style={{ marginTop: 24 }} />
      ) : !offering ? (
        <Text style={s.notice}>No offerings available right now.</Text>
      ) : (
        // Everything sold today is the single Pro plan (Power is retired —
        // see packages/core/src/tiers.ts). Rendered per-package rather than
        // hardcoded to one card so this doesn't break if the RevenueCat
        // offering still has more than one product attached.
        offering.availablePackages.map((pkg) => {
          const def = TIERS.pro;
          return (
            <View key={pkg.identifier} style={s.card}>
              <Text style={s.planLabel}>{def.label}</Text>
              <Text style={s.planPrice}>{pkg.product.priceString}/mo</Text>
              {def.features.slice(0, 3).map((f) => (
                <Text key={f} style={s.feature}>
                  ✓ {f}
                </Text>
              ))}
              <TouchableOpacity
                style={[s.btn, busy === pkg.identifier && s.btnDisabled]}
                disabled={busy !== null}
                onPress={() => buy(pkg)}
              >
                {busy === pkg.identifier ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={s.btnText}>Subscribe</Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })
      )}

      {error && <Text style={s.error}>{error}</Text>}

      {/* Apple guideline 3.1.2: an auto-renewable subscription screen must
          state the terms and link both the EULA (Terms) and Privacy Policy. */}
      <Text style={s.renewalNotice}>
        Subscriptions auto-renew monthly until cancelled. Manage or cancel anytime in your Apple
        ID / Google account subscription settings.
      </Text>
      <View style={s.legalRow}>
        <TouchableOpacity onPress={() => Linking.openURL("https://www.consense.pro/terms")}>
          <Text style={s.legalLink}>Terms of Use</Text>
        </TouchableOpacity>
        <Text style={s.legalDot}>·</Text>
        <TouchableOpacity onPress={() => Linking.openURL("https://www.consense.pro/privacy")}>
          <Text style={s.legalLink}>Privacy Policy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b0d12", padding: 24, paddingTop: 72 },
  closeBtn: { position: "absolute", top: 48, right: 20, padding: 8, zIndex: 1 },
  closeText: { color: "#64748b", fontSize: 18 },
  title: { color: "#e7e9ee", fontSize: 24, fontFamily: FONT.bold, textAlign: "center" },
  subtitle: { color: "#94a3b8", fontSize: 13, textAlign: "center", marginTop: 6, marginBottom: 28 },
  card: {
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },
  planLabel: { color: "#e7e9ee", fontSize: 16, fontFamily: FONT.bold },
  planPrice: { color: "#c7bfff", fontSize: 22, fontFamily: FONT.bold, marginTop: 4, marginBottom: 12 },
  feature: { color: "#94a3b8", fontSize: 13, marginBottom: 4 },
  btn: { backgroundColor: "#6d5efc", borderRadius: 12, paddingVertical: 13, alignItems: "center", marginTop: 12 },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: "#fff", fontFamily: FONT.bold, fontSize: 14 },
  notice: { color: "#94a3b8", fontSize: 13, lineHeight: 19 },
  error: { color: "#fca5a5", fontSize: 13, textAlign: "center", marginTop: 12 },
  renewalNotice: {
    color: "#475569",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 20,
  },
  legalRow: { flexDirection: "row", justifyContent: "center", gap: 8, marginTop: 10 },
  legalLink: { color: "#64748b", fontSize: 12, textDecorationLine: "underline" },
  legalDot: { color: "#334155", fontSize: 12 },
});
