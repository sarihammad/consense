import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";

export type TabId = "ask" | "history" | "account";

const TABS: { id: TabId; label: string; glyph: string }[] = [
  { id: "ask", label: "Ask", glyph: "✦" },
  { id: "history", label: "History", glyph: "↺" },
  { id: "account", label: "Account", glyph: "◍" },
];

/**
 * A light pill-tab bar — each tab's glyph + label sits inside a filled
 * rounded pill when active, echoing the rounded chip language used
 * throughout the rest of the app (mode selector, filter chips).
 */
export function BottomTabBar({
  active,
  onChange,
  showAccount,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
  showAccount: boolean;
}) {
  const { colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const tabs = TABS.filter((t) => t.id !== "account" || showAccount);
  return (
    <View style={s.bar}>
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <TouchableOpacity
            key={t.id}
            onPress={() => onChange(t.id)}
            style={s.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View style={[s.pill, isActive && s.pillActive]}>
              <Text style={[s.glyph, isActive && s.glyphActive]}>{t.glyph}</Text>
              <Text style={[s.label, isActive && s.labelActive]}>{t.label}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function makeStyles(c: Colors) {
  return StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: c.border,
    backgroundColor: c.surface,
    paddingTop: 10,
    paddingBottom: 28,
    paddingHorizontal: 10,
  },
  tab: { flex: 1, alignItems: "center" },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  pillActive: { backgroundColor: c.brandSoft },
  glyph: { color: c.textTertiary, fontSize: 13 },
  glyphActive: { color: c.brandText },
  label: { color: c.textTertiary, fontSize: 13, fontFamily: FONT.bold },
  labelActive: { color: c.brandText },
  });
}
