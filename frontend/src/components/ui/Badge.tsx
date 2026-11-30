import { StyleSheet, Text, View } from "react-native";

import {
  fontSize,
  radius,
  spacing,
  tones,
  type Tone,
} from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

/** Small pill with an optional icon, e.g. a document status. */
export function Badge({
  label,
  tone = "neutral",
  icon,
  testID,
}: {
  label: string;
  tone?: Tone;
  icon?: IconName;
  testID?: string;
}) {
  const { bg, fg } = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]} testID={testID}>
      {icon ? (
        <Icon name={icon} size={12} color={fg} strokeWidth={2.2} />
      ) : null}
      <Text style={[styles.text, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
  },
  text: { fontSize: fontSize.xs, fontWeight: "600" },
});
