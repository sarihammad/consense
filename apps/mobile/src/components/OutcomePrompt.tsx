import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { API_BASE_URL } from "../config";
import { CARD_SHADOW, FONT, RADIUS, SPACING, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";

type Result = "worked" | "partial" | "didnt";

const OPTIONS: { id: Result; label: string; emoji: string }[] = [
  { id: "worked", label: "Worked out", emoji: "✓" },
  { id: "partial", label: "Mixed", emoji: "≈" },
  { id: "didnt", label: "Didn't", emoji: "✕" },
];

/**
 * "How did it turn out?" — mirrors the web OutcomePrompt. Feeds the same
 * calibration loop (@consense/core's applyCalibration), so mobile verdicts
 * count toward it too instead of only web ones.
 */
export function OutcomePrompt({
  runId,
  getToken,
}: {
  runId: string;
  getToken?: () => Promise<string | null>;
}) {
  const { colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [saved, setSaved] = useState<Result | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/runs/${runId}/outcome`)
      .then((r) => r.json())
      .then((d) => setSaved(d.result ?? null))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [runId]);

  const record = async (result: Result) => {
    setSaved(result);
    const token = (await getToken?.()) ?? undefined;
    await fetch(`${API_BASE_URL}/api/runs/${runId}/outcome`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ result }),
    }).catch(() => {});
  };

  if (!loaded) return null;

  return (
    <View style={s.card}>
      <Text style={s.label}>
        {saved ? "Thanks! This improves our calibration." : "How did this turn out?"}
      </Text>
      <View style={s.row}>
        {OPTIONS.map((o) => {
          const active = saved === o.id;
          return (
            <TouchableOpacity
              key={o.id}
              onPress={() => record(o.id)}
              style={[s.chip, active && s.chipActive]}
            >
              <Text style={[s.chipText, active && s.chipTextActive]}>
                {o.emoji} {o.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function makeStyles(c: Colors) {
  return StyleSheet.create({
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...CARD_SHADOW,
  },
  label: { color: c.textSecondary, fontSize: 13, marginBottom: 10 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: { borderColor: c.brand, backgroundColor: c.brandSoft },
  chipText: { color: c.textSecondary, fontSize: 12, fontFamily: FONT.bold },
  chipTextActive: { color: c.brandText },
  });
}
