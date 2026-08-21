import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT } from "../theme";

export type TabId = "ask" | "history" | "account";

const TABS: { id: TabId; label: string }[] = [
  { id: "ask", label: "Ask" },
  { id: "history", label: "History" },
  { id: "account", label: "Account" },
];

/**
 * Text-only by design — a 2-3 item bar reads cleaner without icon glyphs
 * that risk rendering inconsistently, and the app's whole visual language
 * already leans on typography over iconography.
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
            <Text style={[s.label, isActive && s.labelActive]}>{t.label}</Text>
            <View style={[s.indicator, isActive && s.indicatorActive]} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#1e222c",
    backgroundColor: "#0b0d12",
    paddingTop: 10,
    paddingBottom: 28,
  },
  tab: { flex: 1, alignItems: "center", gap: 8 },
  label: { color: "#64748b", fontSize: 13, fontFamily: FONT.bold },
  labelActive: { color: "#e7e9ee" },
  indicator: { height: 2, width: 20, borderRadius: 999, backgroundColor: "transparent" },
  indicatorActive: { backgroundColor: "#6d5efc" },
});
