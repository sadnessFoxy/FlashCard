import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { Icon } from "../../components/ui/Icon";
import { colors, fontSize, spacing } from "../../theme/tokens";

export const MAX_QUESTION_CHARS = 2000;

export function QuestionInput({
  value,
  onChange,
  onSend,
  busy,
}: {
  value: string;
  onChange: (text: string) => void;
  onSend: () => void;
  busy: boolean;
}) {
  const { t } = useTranslation();
  const disabled = busy || value.trim().length === 0;
  return (
    <View style={styles.row}>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={t("chat.placeholder")}
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={MAX_QUESTION_CHARS}
        editable={!busy}
        style={styles.input}
        accessibilityLabel={t("chat.placeholder")}
        testID="chat-input"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("chat.send")}
        accessibilityState={{ disabled, busy }}
        onPress={onSend}
        disabled={disabled}
        style={({ pressed }) => [
          styles.send,
          disabled && styles.sendDisabled,
          pressed && styles.sendPressed,
        ]}
        testID="chat-send"
      >
        {busy ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Icon name="send" size={22} color={colors.onPrimary} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "flex-end", flexDirection: "row", gap: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.inputBorder,
    borderRadius: 24,
    borderWidth: 1.5,
    color: colors.text,
    flex: 1,
    fontSize: fontSize.md,
    maxHeight: 140,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
  },
  send: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  sendDisabled: { opacity: 0.5 },
  sendPressed: { backgroundColor: colors.primaryPressed },
});
