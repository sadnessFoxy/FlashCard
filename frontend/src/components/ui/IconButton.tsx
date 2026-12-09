import { Pressable, StyleSheet } from "react-native";

import { colors, shadow } from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

/**
 * Round 44px icon-only button; the label is read by screen readers. "plain" has no
 * border or shadow (inside cards).
 */
export function IconButton({
  icon,
  label,
  onPress,
  variant = "raised",
  testID,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  variant?: "raised" | "plain";
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        variant === "plain" && styles.plain,
        pressed && styles.pressed,
      ]}
      testID={testID}
    >
      <Icon
        name={icon}
        size={22}
        color={variant === "plain" ? colors.textMuted : colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
    ...shadow,
  },
  plain: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    elevation: 0,
    shadowOpacity: 0,
  },
  pressed: { backgroundColor: colors.surfaceSubtle },
});
