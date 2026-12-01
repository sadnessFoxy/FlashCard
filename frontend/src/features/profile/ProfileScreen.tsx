import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Avatar } from "../../components/ui/Avatar";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Icon, type IconName } from "../../components/ui/Icon";
import { SegmentedTabs } from "../../components/ui/SegmentedTabs";
import { colors, fontSize, spacing } from "../../theme/tokens";
import type { Locale } from "../auth/api";
import { useAuthStore } from "../auth/useAuthStore";
import { UsageCard } from "../usage/UsageCard";
import { updateLanguage } from "./api";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

const LANGUAGES: { value: Locale; label: string }[] = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "English" },
];

/** Screen 4: account, today's AI allowance, language, password, sign out, delete (U4, U9, U10). */
export function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const userUpdated = useAuthStore((s) => s.userUpdated);
  const logout = useAuthStore((s) => s.logout);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [languageError, setLanguageError] = useState(false);

  async function chooseLanguage(locale: Locale) {
    if (locale === user?.locale) return;
    setLanguageError(false);
    try {
      userUpdated(await updateLanguage(locale));
    } catch {
      setLanguageError(true);
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View>
        <Text style={styles.kicker}>{t("profile.kicker")}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {t("profile.title")}
        </Text>
      </View>

      <Card>
        <View style={styles.account}>
          <Avatar email={user?.email} />
          <View style={styles.accountText}>
            <Text style={styles.email} numberOfLines={1} testID="profile-email">
              {user?.email}
            </Text>
            {user && !user.email_verified ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={t("profile.verifyEmail")}
                onPress={() => router.push("/spaces/verify-email")}
                testID="profile-verify"
              >
                <Badge
                  label={t("profile.notVerified")}
                  tone="warning"
                  icon="alert"
                />
              </Pressable>
            ) : (
              <Badge
                label={t("profile.verified")}
                tone="success"
                icon="check"
              />
            )}
          </View>
        </View>
      </Card>

      <UsageCard />

      <Card style={styles.gap}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>{t("profile.language")}</Text>
          <Icon name="globe" size={20} color={colors.textMuted} />
        </View>
        <SegmentedTabs
          options={LANGUAGES}
          value={user?.locale ?? "vi"}
          onChange={(value) => void chooseLanguage(value)}
          testID="profile-language"
        />
        {languageError ? (
          <Text style={styles.error}>{t("common.error")}</Text>
        ) : null}
      </Card>

      <Card style={styles.list}>
        <ListRow
          icon="key"
          label={t("profile.changePassword")}
          onPress={() => setChangingPassword(true)}
          testID="profile-change-password"
        />
      </Card>

      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label={t("auth.logout")}
            variant="outline"
            onPress={() => void signOut()}
            loading={signingOut}
            testID="profile-logout"
          />
        </View>
        <View style={styles.action}>
          <Button
            label={t("profile.deleteAccount")}
            variant="dangerOutline"
            onPress={() => setDeleting(true)}
            testID="profile-delete"
          />
        </View>
      </View>

      <ChangePasswordDialog
        visible={changingPassword}
        onClose={() => setChangingPassword(false)}
      />
      <DeleteAccountDialog
        visible={deleting}
        onClose={() => setDeleting(false)}
      />
    </ScrollView>
  );
}

function ListRow({
  icon,
  label,
  onPress,
  testID,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.row}
      testID={testID}
    >
      <Icon name={icon} size={20} color={colors.textMuted} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Icon name="chevronRight" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    gap: spacing.md,
    maxWidth: 640,
    paddingBottom: spacing.xl,
    paddingHorizontal: 20,
    paddingTop: 22,
    width: "100%",
  },
  kicker: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: "500" },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginTop: 2,
  },
  account: { alignItems: "center", flexDirection: "row", gap: 14 },
  accountText: { flex: 1, gap: 6, minWidth: 0 },
  email: { color: colors.text, fontSize: 16, fontWeight: "700" },
  gap: { gap: 10 },
  cardHead: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: "600" },
  list: { paddingVertical: spacing.xs },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 54,
  },
  rowLabel: { color: colors.text, flex: 1, fontSize: fontSize.md },
  error: { color: colors.danger, fontSize: fontSize.sm },
  actions: { flexDirection: "row", gap: spacing.md, marginTop: spacing.sm },
  action: { flex: 1 },
});
