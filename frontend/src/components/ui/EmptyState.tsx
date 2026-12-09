import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FadeIn } from "../motion/FadeIn";
import { colors, fontSize, spacing } from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

/** Icon in a soft circle, a title and a hint: what is missing and what to do next. */
export function EmptyState({
  icon,
  title,
  hint,
  children,
  testID,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  children?: ReactNode;
  testID?: string;
}) {
  return (
    <FadeIn style={styles.wrap}>
      <View style={styles.box} testID={testID}>
        <View style={styles.circle}>
          <Icon name={icon} size={28} color={colors.primary} weight="duotone" />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        {children}
      </View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "stretch" },
  box: {
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  circle: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 32,
    height: 64,
    justifyContent: "center",
    marginBottom: spacing.xs,
    width: 64,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: "600",
    textAlign: "center",
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    lineHeight: 20,
    maxWidth: 360,
    textAlign: "center",
  },
});
