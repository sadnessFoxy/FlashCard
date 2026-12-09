import { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { motion, nativeDriver, useReducedMotion } from "../../theme/motion";
import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

export interface SheetAction {
  label: string;
  icon: IconName;
  onPress: () => void;
  destructive?: boolean;
  testID?: string;
}

/**
 * Bottom sheet of actions for one item (rename, delete...). It slides up from the bottom
 * edge; tapping outside or "Cancel" closes it. The chosen action runs after closing.
 */
export function ActionSheet({
  visible,
  title,
  actions,
  cancelLabel,
  onClose,
  testID,
}: {
  visible: boolean;
  title?: string;
  actions: SheetAction[];
  cancelLabel: string;
  onClose: () => void;
  testID?: string;
}) {
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    progress.setValue(reduced ? 1 : 0);
    if (reduced) return;
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.base,
      easing: motion.enter,
      useNativeDriver: nativeDriver,
    }).start();
  }, [visible, reduced, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [32, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityLabel={cancelLabel}
        testID={testID ? `${testID}-backdrop` : undefined}
      >
        <Animated.View
          style={[
            styles.sheet,
            { opacity: progress, transform: [{ translateY }] },
          ]}
          testID={testID}
        >
          {/* Taps inside the sheet must not close it. */}
          <Pressable onPress={() => undefined} accessible={false}>
            <View style={styles.handle} />
            {title ? (
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            ) : null}
            {actions.map((a) => {
              const color = a.destructive ? colors.danger : colors.text;
              return (
                <Pressable
                  key={a.label}
                  accessibilityRole="button"
                  onPress={() => {
                    onClose();
                    a.onPress();
                  }}
                  style={({ pressed }) => [
                    styles.row,
                    pressed && styles.rowPressed,
                  ]}
                  testID={a.testID}
                >
                  <Icon name={a.icon} size={20} color={color} />
                  <Text style={[styles.label, { color }]}>{a.label}</Text>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.cancel,
                pressed && styles.rowPressed,
              ]}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: "rgba(23, 33, 43, 0.32)",
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg + 6,
    borderTopRightRadius: radius.lg + 6,
    maxWidth: 520,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    width: "100%",
  },
  handle: {
    alignSelf: "center",
    backgroundColor: colors.border,
    borderRadius: 3,
    height: 5,
    marginBottom: spacing.sm,
    width: 40,
  },
  title: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: "600",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  row: {
    alignItems: "center",
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  rowPressed: { backgroundColor: colors.surfaceSubtle },
  label: { fontSize: fontSize.md, fontWeight: "500" },
  cancel: {
    alignItems: "center",
    borderRadius: radius.md,
    justifyContent: "center",
    marginTop: spacing.xs,
    minHeight: 52,
  },
  cancelText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    fontWeight: "600",
  },
});
