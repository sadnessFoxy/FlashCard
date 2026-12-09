import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FadeIn } from "../../components/motion/FadeIn";
import { useTranslation } from "react-i18next";

import { Button } from "../../components/ui/Button";
import { Icon, LogoMark } from "../../components/ui/Icon";
import { SegmentedTabs } from "../../components/ui/SegmentedTabs";
import { TextField } from "../../components/ui/TextField";
import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { login, register } from "./api";
import { authErrorMessage } from "./errorMessage";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { useAuthStore } from "./useAuthStore";

type Mode = "login" | "register";

// Mirrors the server rules for instant feedback; the server stays the source of truth.
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string;
  confirm?: string;
}

export function LoginScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const signedIn = useAuthStore((s) => s.signedIn);
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const toggle = { show: t("auth.showPassword"), hide: t("auth.hidePassword") };

  function switchMode(next: Mode) {
    setMode(next);
    setFieldErrors({});
    setFormError(null);
    setConfirm("");
  }

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!EMAIL_PATTERN.test(email.trim()))
      errors.email = t("auth.errors.invalidEmail");
    if (mode === "login" && password.length === 0)
      errors.password = t("auth.errors.passwordRequired");
    if (mode === "register") {
      if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = t("auth.errors.weakPassword.too_short");
      }
      if (confirm !== password)
        errors.confirm = t("auth.errors.passwordMismatch");
    }
    return errors;
  }

  async function submit() {
    const errors = validate();
    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const credentials = { email: email.trim(), password };
      const user =
        mode === "login"
          ? await login(credentials)
          : await register(credentials, i18n.language === "en" ? "en" : "vi");
      signedIn(user);
    } catch (error) {
      setFormError(authErrorMessage(error, t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <FadeIn style={styles.brand}>
          <LogoMark size={64} />
          <Text style={styles.title} accessibilityRole="header">
            {t("common.appName")}
          </Text>
          <Text style={styles.subtitle}>{t("auth.tagline")}</Text>
        </FadeIn>

        <SegmentedTabs
          options={(["login", "register"] as const).map((m) => ({
            value: m,
            label: t(m === "login" ? "auth.login" : "auth.register"),
          }))}
          value={mode}
          onChange={switchMode}
          testID="auth-tab"
        />

        <View style={styles.form}>
          <TextField
            label={t("auth.email")}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            inputMode="email"
            error={fieldErrors.email}
            icon="mail"
            testID="auth-email"
          />
          <TextField
            label={t("auth.password")}
            value={password}
            onChangeText={setPassword}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            secureToggle={toggle}
            error={fieldErrors.password}
            icon="lock"
            testID="auth-password"
          />
          {mode === "register" && (
            <TextField
              label={t("auth.confirmPassword")}
              value={confirm}
              onChangeText={setConfirm}
              autoComplete="new-password"
              secureToggle={toggle}
              error={fieldErrors.confirm}
              icon="lock"
              testID="auth-confirm"
            />
          )}
          {mode === "register" && (
            <Text style={styles.hint}>{t("auth.passwordHint")}</Text>
          )}

          {formError && (
            <View
              style={styles.formError}
              accessibilityRole="alert"
              testID="auth-form-error"
            >
              <Icon name="alert" size={20} color={colors.danger} />
              <Text style={styles.formErrorText}>{formError}</Text>
            </View>
          )}

          <Button
            label={t(mode === "login" ? "auth.login" : "auth.createAccount")}
            onPress={() => void submit()}
            loading={submitting}
            testID="auth-submit"
          />
          <GoogleSignInButton onSignedIn={signedIn} onError={setFormError} />
          {mode === "login" && (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push("/forgot-password")}
              testID="auth-forgot"
            >
              <Text style={styles.forgot}>{t("auth.forgotPassword")}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { backgroundColor: colors.background, flex: 1 },
  forgot: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: "600",
    textAlign: "center",
  },
  container: {
    alignSelf: "center",
    gap: spacing.lg,
    maxWidth: 420,
    paddingHorizontal: spacing.lg + 4,
    paddingBottom: spacing.xl,
    paddingTop: 36,
    // Centred on tall screens; scrolls when the keyboard takes the space.
    flexGrow: 1,
    justifyContent: "center",
    width: "100%",
  },
  brand: {
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: "700",
    letterSpacing: -0.5,
    marginTop: spacing.sm,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: "center",
  },
  form: { gap: spacing.lg },
  hint: { color: colors.textMuted, fontSize: fontSize.sm },
  formError: {
    alignItems: "flex-start",
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
  },
  formErrorText: {
    color: colors.danger,
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
});
