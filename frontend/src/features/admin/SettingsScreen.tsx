import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Icon } from "../../components/ui/Icon";
import { TextField } from "../../components/ui/TextField";
import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { AdminPage } from "./AdminPage";
import { useAdminSettings, useUpdateSettings } from "./hooks";
import { adminText, Grid, Panel } from "./parts";

type NumberKey =
  | "user_daily_query_limit"
  | "max_file_size_mb"
  | "max_pages"
  | "max_documents_per_user"
  | "ai_daily_token_budget";

const GROUPS: { key: string; fields: NumberKey[] }[] = [
  { key: "quota", fields: ["user_daily_query_limit"] },
  {
    key: "uploads",
    fields: ["max_file_size_mb", "max_pages", "max_documents_per_user"],
  },
  { key: "budget", fields: ["ai_daily_token_budget"] },
];

/** Screen 24: runtime settings; shows old and new values before saving (A5). */
export function SettingsScreen() {
  const { t } = useTranslation();
  const settings = useAdminSettings();
  const update = useUpdateSettings();
  const [draft, setDraft] = useState<Record<string, string | boolean>>({});

  const values = settings.data?.values ?? {};
  useEffect(() => {
    if (settings.data) setDraft({});
  }, [settings.data]);

  const changes: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(draft)) {
    const next = typeof raw === "boolean" ? raw : Number(raw);
    if (
      next !== values[key] &&
      !(typeof next === "number" && Number.isNaN(next))
    ) {
      changes[key] = next;
    }
  }
  const changed = Object.keys(changes);
  const aiEnabled = (draft.ai_enabled ?? values.ai_enabled) as boolean;

  return (
    <AdminPage
      title={t("admin.settings.title")}
      subtitle={t("admin.settings.subtitle")}
      loading={settings.isPending}
      error={settings.isError}
    >
      <Grid>
        {GROUPS.map((group) => (
          <Panel
            key={group.key}
            title={t(`admin.settings.group.${group.key}.title`)}
            basis={300}
          >
            <Text style={adminText.muted}>
              {t(`admin.settings.group.${group.key}.hint`)}
            </Text>
            {group.fields.map((key) => (
              <View key={key} style={styles.field}>
                <TextField
                  label={t(`admin.settings.${key}`)}
                  value={String(draft[key] ?? values[key] ?? "")}
                  onChangeText={(text) =>
                    setDraft((d) => ({ ...d, [key]: text }))
                  }
                  keyboardType="number-pad"
                  testID={`admin-setting-${key}`}
                />
                <Text style={adminText.small}>
                  {t("admin.settings.default", {
                    value: settings.data?.defaults[key],
                  })}
                </Text>
              </View>
            ))}
          </Panel>
        ))}
      </Grid>

      {changed.length > 0 ? (
        <View style={styles.pending} testID="admin-settings-diff">
          <View style={styles.pendingHead}>
            <Icon name="alert" size={20} color={colors.warning} />
            <Text style={styles.pendingTitle}>
              {t("admin.settings.review")}
            </Text>
          </View>
          {changed.map((key) => (
            <Text key={key} style={styles.pendingLine}>
              {t(`admin.settings.${key}`)}: {String(values[key])} →{" "}
              {String(changes[key])}
            </Text>
          ))}
          <View style={adminText.row}>
            <Button
              label={t("admin.settings.save")}
              onPress={() => update.mutate(changes)}
              loading={update.isPending}
              testID="admin-settings-save"
            />
            <Button
              label={t("common.cancel")}
              variant="secondary"
              onPress={() => setDraft({})}
              testID="admin-settings-cancel"
            />
          </View>
        </View>
      ) : null}
      {update.isError ? (
        <Text style={adminText.danger}>{t("admin.settings.invalid")}</Text>
      ) : null}

      <Card style={styles.danger}>
        <View style={styles.pendingHead}>
          <Icon name="alert" size={20} color={colors.danger} />
          <Text style={styles.dangerTitle}>
            {t("admin.settings.emergency")}
          </Text>
        </View>
        <Text style={adminText.muted}>{t("admin.settings.aiHint")}</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={t("admin.settings.ai_enabled")}
          accessibilityState={{ checked: aiEnabled }}
          onPress={() => setDraft((d) => ({ ...d, ai_enabled: !aiEnabled }))}
          style={styles.switchRow}
          testID="admin-ai-switch"
        >
          <Text style={styles.switchLabel}>
            {t("admin.settings.ai_enabled")}:{" "}
            <Text style={aiEnabled ? styles.on : styles.off}>
              {t(aiEnabled ? "admin.overview.aiOn" : "admin.overview.aiOff")}
            </Text>
          </Text>
          <View style={[styles.track, aiEnabled && styles.trackOn]}>
            <View style={[styles.knob, aiEnabled && styles.knobOn]} />
          </View>
        </Pressable>
      </Card>

      <Text style={adminText.small}>{t("admin.settings.applies")}</Text>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  pending: {
    backgroundColor: colors.warningBg,
    borderRadius: radius.lg,
    gap: spacing.sm,
    padding: 18,
  },
  pendingHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  pendingTitle: { color: "#5C3E00", fontSize: fontSize.md, fontWeight: "700" },
  pendingLine: { color: colors.text, fontSize: 14 },
  danger: { borderColor: colors.dangerBorder, gap: spacing.md },
  dangerTitle: {
    color: colors.danger,
    fontSize: fontSize.md,
    fontWeight: "700",
  },
  switchRow: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: spacing.lg,
    minHeight: 44,
  },
  switchLabel: { color: colors.text, fontSize: 14, fontWeight: "600" },
  on: { color: colors.success },
  off: { color: colors.danger },
  track: {
    backgroundColor: colors.inputBorder,
    borderRadius: 14,
    height: 28,
    justifyContent: "center",
    paddingHorizontal: 3,
    width: 48,
  },
  trackOn: { backgroundColor: colors.success },
  knob: {
    backgroundColor: colors.surface,
    borderRadius: 11,
    height: 22,
    width: 22,
  },
  knobOn: { alignSelf: "flex-end" },
});
