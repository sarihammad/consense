import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Tier } from "@consense/core";
import { FONT } from "../theme";

export default function AccountScreen({
  tier,
  tierLabel,
  credits,
  monthlyCredits,
  onUpgradePress,
  onSignOutPress,
}: {
  tier: Tier;
  tierLabel: string | null;
  credits: number | null;
  monthlyCredits: number | null;
  onUpgradePress?: () => void;
  onSignOutPress?: () => void;
}) {
  return (
    <View style={s.root}>
      <Text style={s.title}>Account</Text>

      <View style={s.card}>
        <Text style={s.planLabel}>{tierLabel ?? "Free"}</Text>
        {credits !== null && (
          <Text style={s.creditsText}>
            {credits >= 100000
              ? "Unlimited verdicts"
              : `${credits} of ${monthlyCredits ?? credits} verdicts left this month`}
          </Text>
        )}
        {tier === "free" && onUpgradePress && (
          <TouchableOpacity style={s.btn} onPress={onUpgradePress}>
            <Text style={s.btnText}>Upgrade to Pro</Text>
          </TouchableOpacity>
        )}
      </View>

      {onSignOutPress && (
        <TouchableOpacity style={s.signOutBtn} onPress={onSignOutPress}>
          <Text style={s.signOutText}>Sign out</Text>
        </TouchableOpacity>
      )}

      <View style={s.legalRow}>
        <TouchableOpacity onPress={() => Linking.openURL("https://www.consense.pro/terms")}>
          <Text style={s.legalLink}>Terms</Text>
        </TouchableOpacity>
        <Text style={s.legalDot}>·</Text>
        <TouchableOpacity onPress={() => Linking.openURL("https://www.consense.pro/privacy")}>
          <Text style={s.legalLink}>Privacy</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b0d12", padding: 18, paddingTop: 64 },
  title: { color: "#e7e9ee", fontSize: 22, fontFamily: FONT.bold, marginBottom: 20 },
  card: {
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },
  planLabel: { color: "#e7e9ee", fontSize: 17, fontFamily: FONT.bold },
  creditsText: { color: "#94a3b8", fontSize: 13, marginTop: 6 },
  btn: {
    backgroundColor: "#6d5efc",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
  },
  btnText: { color: "#fff", fontFamily: FONT.bold, fontSize: 14 },
  signOutBtn: {
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
  signOutText: { color: "#94a3b8", fontFamily: FONT.bold, fontSize: 14 },
  legalRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: "auto",
    paddingBottom: 12,
  },
  legalLink: { color: "#64748b", fontSize: 12, textDecorationLine: "underline" },
  legalDot: { color: "#334155", fontSize: 12 },
});
