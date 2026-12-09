import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Icon, LogoMark } from "../../components/ui/Icon";
import { TextField } from "../../components/ui/TextField";
import { colors, fontSize, spacing } from "../../theme/tokens";
import { confirmEmailVerification, sendEmailVerification } from "./api";
import { authErrorMessage } from "./errorMessage";
import { useAuthStore } from "./useAuthStore";

const CODE_LENGTH = 6;

/**
 * Screen 3: the only screen of an account whose email is not verified yet (U2).
 * The code was emailed at sign-up; once confirmed, the layouts move on to the app.
 */
export function VerifyEmailScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const userUpdated = useAuthStore((s) => s.userUpdated);
  const logout = useAuthStore((s) => s.logout);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    setMessage(null);
    try {
      userUpdated(await confirmEmailVerification(code.trim()));
    } catch (e) {
      setMessage({ text: authErrorMessage(e, t), error: true });
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setMessage(null);
    try {
      await sendEmailVerification();
      setMessage({ text: t("verify.resent"), error: false });
    } catch (e) {
      setMessage({ text: authErrorMessage(e, t), error: true });
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.brand}>
        <LogoMark size={44} />
        <Text style={styles.title} accessibilityRole="header">
          {t("verify.title")}
        </Text>
        <Text style={styles.text}>
          {t("verify.hint", { email: user?.email ?? "" })}
        </Text>
      </View>

      <Card style={styles.form}>
        <TextField
          label={t("forgot.code")}
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          icon="key"
          testID="verify-code"
        />
        <Button
          label={t("verify.confirm")}
          onPress={() => void confirm()}
          loading={busy}
          disabled={code.trim().length !== CODE_LENGTH}
          testID="verify-submit"
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => void resend()}
          testID="verify-resend"
        >
          <Text style={styles.link}>{t("verify.resend")}</Text>
        </Pressable>
        {message ? (
          <View style={styles.message}>
            {message.error ? (
              <Icon name="alert" size={18} color={colors.danger} />
            ) : null}
            <Text
              style={[styles.messageText, message.error && styles.error]}
              accessibilityRole={message.error ? "alert" : undefined}
              testID="verify-message"
            >
              {message.text}
            </Text>
          </View>
        ) : null}
      </Card>

      <Text style={styles.muted}>{t("verify.wrongEmail")}</Text>
      <Button
        label={t("verify.useOther")}
        variant="outline"
        icon="logout"
        onPress={() => void logout()}
        testID="verify-logout"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    flexGrow: 1,
    gap: spacing.md,
    justifyContent: "center",
    maxWidth: 440,
    padding: spacing.xl,
    width: "100%",
  },
  brand: { alignItems: "center", gap: spacing.sm },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: "700" },
  text: { color: colors.text, fontSize: fontSize.md, textAlign: "center" },
  form: { gap: spacing.md },
  link: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: "600",
    textAlign: "center",
  },
  message: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  messageText: { color: colors.textMuted, flex: 1, fontSize: fontSize.sm },
  error: { color: colors.danger },
  muted: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: "center",
  },
});
