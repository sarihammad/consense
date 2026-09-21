import { Text, TouchableOpacity } from "react-native";
import { useTheme } from "../ThemeContext";

/** Sun/moon button — switches between dark (the default) and light. */
export function ThemeToggle() {
  const { mode, colors, toggle } = useTheme();
  return (
    <TouchableOpacity
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Text style={{ fontSize: 15, color: colors.textTertiary }}>{mode === "dark" ? "☀" : "☾"}</Text>
    </TouchableOpacity>
  );
}
