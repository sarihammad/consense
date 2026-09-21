import { useMemo } from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Tier } from "@consense/core";
import { CARD_SHADOW, FONT, RADIUS, SPACING, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";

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
  const { mode, colors: c, toggle } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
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

      <View style={s.card}>
        <View style={s.rowBetween}>
          <View>
            <Text style={s.planLabel}>Appearance</Text>
            <Text style={s.creditsText}>{mode === "dark" ? "Dark" : "Light"}</Text>
          </View>
          <TouchableOpacity style={s.themeBtn} onPress={toggle}>
            <Text style={s.themeBtnText}>{mode === "dark" ? "Switch to light" : "Switch to dark"}</Text>
          </TouchableOpacity>
        </View>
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

function makeStyles(c: Colors) {
  return StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg, padding: SPACING.lg + 2, paddingTop: 64 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  themeBtn: {
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceAlt,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  themeBtnText: { color: c.textSecondary, fontFamily: FONT.bold, fontSize: 12 },
  title: { color: c.textPrimary, fontSize: 23, fontFamily: FONT.black, marginBottom: 20 },
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: RADIUS.lg,
    padding: 18,
    marginBottom: 14,
    ...CARD_SHADOW,
  },
  planLabel: { color: c.textPrimary, fontSize: 17, fontFamily: FONT.bold },
  creditsText: { color: c.textSecondary, fontSize: 13, marginTop: 6 },
  btn: {
    backgroundColor: c.brand,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
  },
  btnText: { color: c.textOnBrand, fontFamily: FONT.bold, fontSize: 14 },
  signOutBtn: {
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
  signOutText: { color: c.textSecondary, fontFamily: FONT.bold, fontSize: 14 },
  legalRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: "auto",
    paddingBottom: 12,
  },
  legalLink: { color: c.textTertiary, fontSize: 12, textDecorationLine: "underline" },
  legalDot: { color: c.borderStrong, fontSize: 12 },
  });
}
