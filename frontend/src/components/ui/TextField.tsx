import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

interface Props extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string | null;
  /** Adds a show/hide toggle; labels come from the caller (i18n). */
  secureToggle?: { show: string; hide: string };
  icon?: IconName;
}

export function TextField({
  label,
  error,
  secureToggle,
  icon,
  testID,
  onFocus,
  onBlur,
  ...input
}: Props) {
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);
  const secure = Boolean(secureToggle) && !revealed;
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          error ? styles.inputRowError : null,
        ]}
      >
        {icon ? <Icon name={icon} size={20} color={colors.textMuted} /> : null}
        <TextInput
          {...input}
          accessibilityLabel={label}
          secureTextEntry={secure}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          testID={testID}
        />
        {secureToggle && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setRevealed((v) => !v)}
            hitSlop={8}
            testID={testID ? `${testID}-toggle` : undefined}
          >
            <Text style={styles.toggle}>
              {revealed ? secureToggle.hide : secureToggle.show}
            </Text>
          </Pressable>
        )}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { color: colors.textLabel, fontSize: fontSize.sm, fontWeight: "600" },
  inputRow: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.inputBorder,
    borderRadius: radius.md,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: 14,
  },
  inputRowFocused: { borderColor: colors.primary },
  inputRowError: { borderColor: colors.danger },
  input: { color: colors.text, flex: 1, fontSize: 16, minHeight: 45 },
  toggle: { color: colors.primary, fontSize: fontSize.sm, fontWeight: "600" },
  error: { color: colors.danger, fontSize: fontSize.sm },
});
