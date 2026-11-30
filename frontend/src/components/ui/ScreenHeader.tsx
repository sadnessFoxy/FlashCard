import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, fontSize, spacing } from "../../theme/tokens";
import { IconButton } from "./IconButton";

/** Round back button, centred title and an optional action on the right. */
export function ScreenHeader({
  title,
  backLabel,
  onBack,
  right,
  titleTestID,
  backTestID = "screen-back",
}: {
  title: string;
  backLabel: string;
  onBack: () => void;
  right?: ReactNode;
  titleTestID?: string;
  backTestID?: string;
}) {
  return (
    <View style={styles.bar}>
      <IconButton
        icon="chevronLeft"
        label={backLabel}
        onPress={onBack}
        testID={backTestID}
      />
      <Text
        style={styles.title}
        accessibilityRole="header"
        numberOfLines={2}
        testID={titleTestID}
      >
        {title}
      </Text>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
  },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: "700",
    lineHeight: 22,
    textAlign: "center",
  },
  side: { alignItems: "flex-end", minWidth: 44 },
});
