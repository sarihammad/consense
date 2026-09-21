import { StyleSheet, Text, View } from "react-native";
import { FONT } from "../theme";

/**
 * A colored circular initial badge for a panel model — the mobile
 * equivalent of the provider logos in the reference screenshots. We don't
 * bundle OpenAI/Anthropic/Google/DeepSeek logomarks (trademarked assets we
 * don't have rights to ship), so each model gets a badge tinted with its own
 * brand-ish color from packages/core's models.ts instead.
 */
export function ModelAvatar({
  label,
  color,
  size = 36,
}: {
  label: string;
  color: string;
  size?: number;
}) {
  return (
    <View
      style={[
        s.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${color}1f`,
        },
      ]}
    >
      <Text style={[s.letter, { color, fontSize: size * 0.42 }]}>{label.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center" },
  letter: { fontFamily: FONT.black },
});
