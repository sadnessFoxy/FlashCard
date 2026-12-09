import { ActivityIndicator, StyleSheet, Text } from "react-native";

import { AnimatedPressable } from "../motion/AnimatedPressable";

import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

/**
 * primary: filled teal; outline: teal border; secondary: neutral border; soft: pale teal;
 * danger: filled red; dangerOutline: red text on white.
 */
type Variant =
  "primary" | "outline" | "secondary" | "soft" | "danger" | "dangerOutline";

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  icon?: IconName;
  /** Put the icon after the label (e.g. a "next" arrow). */
  iconAfter?: boolean;
  testID?: string;
}

const LOOK: Record<Variant, { box: object; text: string }> = {
  primary: { box: { backgroundColor: colors.primary }, text: colors.onPrimary },
  outline: {
    box: {
      backgroundColor: colors.surface,
      borderColor: colors.primary,
      borderWidth: 1.5,
    },
    text: colors.primary,
  },
  secondary: {
    box: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
    },
    text: colors.text,
  },
  soft: { box: { backgroundColor: colors.primarySoft }, text: colors.primary },
  danger: { box: { backgroundColor: colors.danger }, text: colors.onPrimary },
  dangerOutline: {
    box: {
      backgroundColor: colors.surface,
      borderColor: colors.dangerBorder,
      borderWidth: 1.5,
    },
    text: colors.danger,
  },
};

export function Button({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  icon,
  iconAfter = false,
  testID,
}: Props) {
  const inactive = disabled || loading;
  const look = LOOK[variant];
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      testID={testID}
      style={[styles.base, look.box, inactive && styles.inactive]}
      pressedStyle={styles.pressed}
    >
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <>
          {icon && !iconAfter ? (
            <Icon name={icon} size={18} color={look.text} />
          ) : null}
          <Text style={[styles.label, { color: look.text }]}>{label}</Text>
          {icon && iconAfter ? (
            <Icon name={icon} size={18} color={look.text} />
          ) : null}
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 18,
  },
  pressed: { opacity: 0.9 },
  inactive: { opacity: 0.55 },
  label: { fontSize: fontSize.md, fontWeight: "600" },
});
