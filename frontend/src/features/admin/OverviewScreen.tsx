import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { colors, radius, spacing, type Tone } from "../../theme/tokens";
import { AdminPage } from "./AdminPage";
import { useAdminSettings, useOverview } from "./hooks";
import { adminText, Grid, InfoRow, Panel, StatCard } from "./parts";
import { STATUS_COLOR, STATUS_ORDER } from "./statusColors";

const BUDGET_ALERT_PERCENT = 80;

const BREAKER_TONE: Record<string, Tone> = {
  closed: "success",
  half_open: "warning",
  open: "danger",
};

/** Screen 20: usage, documents, AI and queue at a glance (A2). */
export function OverviewScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const overview = useOverview();
  const settings = useAdminSettings();
  const data = overview.data;
  const dailyLimit = settings.data?.values.user_daily_query_limit;

  const warnings: string[] = [];
  if (data) {
    if (!data.ai_enabled) warnings.push(t("admin.overview.warnAiOff"));
    if (data.circuit_state !== "closed")
      warnings.push(t("admin.overview.warnBreaker"));
    if (
      data.ai_budget_used_percent !== null &&
      data.ai_budget_used_percent >= BUDGET_ALERT_PERCENT
    )
      warnings.push(
        t("admin.overview.warnBudget", {
          percent: data.ai_budget_used_percent,
        }),
      );
  }

  const statuses = data
    ? STATUS_ORDER.filter((s) => (data.documents_by_status[s] ?? 0) > 0)
    : [];
  const documentTotal = statuses.reduce(
    (sum, s) => sum + (data?.documents_by_status[s] ?? 0),
    0,
  );

  return (
    <AdminPage
      title={t("admin.overview.title")}
      subtitle={t("admin.overview.subtitle")}
      loading={overview.isPending}
      error={overview.isError}
    >
      {data ? (
        <>
          {warnings.length > 0 ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Icon name="alert" size={22} color={colors.warning} />
              <Text style={styles.alertText}>{warnings.join(" ")}</Text>
              <Button
                label={t("admin.overview.openSettings")}
                variant="outline"
                onPress={() => router.push("/admin/settings")}
              />
            </View>
          ) : null}

          <Grid>
            <StatCard
              label={t("admin.overview.users")}
              value={data.users_total}
              hint={t("admin.overview.activeHint", {
                count: data.users_active_today,
              })}
              icon="users"
            />
            <StatCard
              label={t("admin.overview.questionsToday")}
              value={data.questions_today}
              hint={
                dailyLimit !== undefined
                  ? t("admin.overview.limitHint", { limit: dailyLimit })
                  : undefined
              }
              icon="message"
            />
            <StatCard
              label={
                data.ai_budget_used_percent !== null
                  ? t("admin.overview.budget")
                  : t("admin.overview.tokens")
              }
              value={
                data.ai_budget_used_percent !== null
                  ? `${data.ai_budget_used_percent}%`
                  : data.ai_tokens_today.toLocaleString("vi-VN")
              }
              hint={t("admin.overview.resetHint")}
              icon="bolt"
              tone={
                (data.ai_budget_used_percent ?? 0) >= BUDGET_ALERT_PERCENT
                  ? "warning"
                  : "amber"
              }
            />
            <StatCard
              label={t("admin.overview.breaker")}
              value={t(`admin.overview.breakerState.${data.circuit_state}`)}
              hint={t(
                data.ai_enabled
                  ? "admin.overview.aiWorking"
                  : "admin.overview.aiStopped",
              )}
              icon="shield"
              tone={BREAKER_TONE[data.circuit_state] ?? "neutral"}
            />
          </Grid>

          <Grid>
            <Panel title={t("admin.overview.documents")} grow={1} basis={280}>
              {documentTotal > 0 ? (
                <View style={styles.bar}>
                  {statuses.map((s) => (
                    <View
                      key={s}
                      style={{
                        backgroundColor: STATUS_COLOR[s],
                        flex: data.documents_by_status[s],
                        height: 14,
                      }}
                    />
                  ))}
                </View>
              ) : (
                <Text style={adminText.muted}>
                  {t("admin.documents.empty")}
                </Text>
              )}
              <View>
                {statuses.map((s) => (
                  <View key={s} style={styles.legend}>
                    <View
                      style={[styles.dot, { backgroundColor: STATUS_COLOR[s] }]}
                    />
                    <Text style={styles.legendLabel}>
                      {t(`documents.status.${s}`)}
                    </Text>
                    <Text style={styles.legendCount}>
                      {data.documents_by_status[s]}
                    </Text>
                  </View>
                ))}
              </View>
            </Panel>

            <Panel title={t("admin.overview.aiToday")} grow={1} basis={280}>
              <View>
                <InfoRow
                  label={t("admin.overview.aiCalls")}
                  value={data.ai_calls_today}
                />
                <InfoRow
                  label={t("admin.overview.aiFailures")}
                  value={
                    <Text
                      style={[
                        styles.infoValue,
                        data.ai_failures_today > 0 && styles.infoDanger,
                      ]}
                    >
                      {data.ai_failures_today}
                    </Text>
                  }
                />
                <InfoRow
                  label={t("admin.overview.tokens")}
                  value={data.ai_tokens_today.toLocaleString("vi-VN")}
                />
                <InfoRow
                  label={t("admin.overview.ai")}
                  value={t(
                    data.ai_enabled
                      ? "admin.overview.aiOn"
                      : "admin.overview.aiOff",
                  )}
                />
                <InfoRow
                  label={t("admin.overview.queue")}
                  value={data.queue_length}
                />
              </View>
            </Panel>
          </Grid>

          <Text style={adminText.small}>{t("admin.overview.note")}</Text>
        </>
      ) : null}
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  alert: {
    alignItems: "center",
    backgroundColor: colors.warningBg,
    borderRadius: radius.lg - 2,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  alertText: {
    color: "#5C3E00",
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    minWidth: 200,
  },
  bar: { borderRadius: 7, flexDirection: "row", gap: 2, overflow: "hidden" },
  legend: {
    alignItems: "center",
    borderBottomColor: colors.rowDivider,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 34,
  },
  dot: { borderRadius: 5, height: 10, width: 10 },
  legendLabel: { color: colors.text, flex: 1, fontSize: 14 },
  legendCount: { color: colors.text, fontSize: 14, fontWeight: "700" },
  infoValue: { color: colors.text, fontSize: 14, fontWeight: "700" },
  infoDanger: { color: colors.danger },
});
