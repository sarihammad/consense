import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { FONT, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";

/** A circular progress ring showing verdict confidence, as in the reference
 *  screenshots' "Panel agreement" ring — swapped in for the old flat bar. */
export function ConfidenceRing({
  value,
  size = 108,
  strokeWidth = 10,
}: {
  /** 0-100 */
  value: number;
  size?: number;
  strokeWidth?: number;
}) {
  const { colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference * (1 - clamped / 100);
  const color = clamped >= 70 ? c.success : clamped >= 40 ? c.warning : c.danger;

  return (
    <View style={[s.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={c.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          fill="none"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={s.center}>
        <Text style={s.value}>{Math.round(clamped)}%</Text>
      </View>
    </View>
  );
}

function makeStyles(c: Colors) {
  return StyleSheet.create({
    wrap: { alignItems: "center", justifyContent: "center" },
    center: { position: "absolute", alignItems: "center", justifyContent: "center" },
    value: { color: c.textPrimary, fontSize: 22, fontFamily: FONT.black },
  });
}
