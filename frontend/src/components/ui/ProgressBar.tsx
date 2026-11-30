import { StyleSheet, View } from "react-native";

import { colors } from "../../theme/tokens";

/** Thin progress track; value is 0 to 1. */
export function ProgressBar({
  value,
  color = colors.primary,
}: {
  value: number;
  color?: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
    >
      <View
        style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.border,
    borderRadius: 3,
    height: 6,
    overflow: "hidden",
  },
  fill: { borderRadius: 3, height: 6 },
});
