import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { ApiError } from "../../api/errors";
import { Avatar } from "../../components/ui/Avatar";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { TextField } from "../../components/ui/TextField";
import { colors, spacing } from "../../theme/tokens";
import { AdminPage } from "./AdminPage";
import {
  useAdminSettings,
  useAdminUser,
  useBlockUser,
  useDeleteUser,
  useSetUserQuota,
  useSignOutUser,
  useUnblockUser,
} from "./hooks";
import { adminText, InfoRow, Panel } from "./parts";
import { ReasonDialog } from "./ReasonDialog";
import { ofLimit, questionLimit, UserStatusBadge } from "./UsersScreen";

type Action = "block" | "signOut" | "delete" | null;

const DAY_MS = 86_400_000;

/** Screen 22: one user (metadata only, R13) and the admin actions on it; all audited. */
export function UserScreen({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const user = useAdminUser(userId);
  const settings = useAdminSettings();
  const block = useBlockUser();
  const unblock = useUnblockUser();
  const signOut = useSignOutUser();
  const setQuota = useSetUserQuota();
  const remove = useDeleteUser();
  const [action, setAction] = useState<Action>(null);
  const [limit, setLimit] = useState("");
  const [days, setDays] = useState("");
  const [error, setError] = useState<string | null>(null);

  const errorText = (e: unknown) =>
    e instanceof ApiError && e.code === "CANNOT_TARGET_SELF"
      ? t("admin.errors.self")
      : t("common.error");

  async function confirm(reason: string) {
    setError(null);
    try {
      if (action === "block") await block.mutateAsync({ id: userId, reason });
      if (action === "signOut") await signOut.mutateAsync(userId);
      if (action === "delete") {
        await remove.mutateAsync({ id: userId, reason });
        router.replace("/admin/users");
      }
      setAction(null);
    } catch (e) {
      setError(errorText(e));
    }
  }

  function saveQuota(clear: boolean) {
    const n = Number(limit);
    const expires =
      Number(days) > 0
        ? new Date(Date.now() + Number(days) * DAY_MS).toISOString()
        : null;
    if (!clear && !(limit.trim() && Number.isInteger(n) && n >= 0)) return;
    setQuota.mutate({
      id: userId,
      dailyLimit: clear ? null : n,
      expiresAt: clear ? null : expires,
    });
  }

  const data = user.data;
  const values = settings.data?.values ?? {};
  const docLimit = values.max_documents_per_user;
  const qLimit = data
    ? questionLimit(data, values.user_daily_query_limit)
    : null;
  const share = (value: number, max: unknown) =>
    typeof max === "number" && max > 0 ? Math.min(1, value / max) : 0;

  return (
    <AdminPage
      title={t("admin.users.detailTitle")}
      subtitle={data?.email}
      back={{
        label: t("admin.users.backToList"),
        onPress: () => router.push("/admin/users"),
      }}
      loading={user.isPending}
      error={user.isError}
    >
      {data ? (
        <View style={styles.columns}>
          <Panel grow={1} basis={320}>
            <View style={styles.who}>
              <Avatar email={data.email} size={60} />
              <View style={styles.whoText}>
                <Text style={styles.email} numberOfLines={2}>
                  {data.email}
                </Text>
                <View style={styles.badges}>
                  <UserStatusBadge user={data} />
                  {data.sign_in_methods.map((m) => (
                    <Badge key={m} label={t(`admin.users.method.${m}`)} />
                  ))}
                  {data.role === "admin" ? (
                    <Badge label={t("admin.users.admin")} tone="primary" />
                  ) : null}
                </View>
              </View>
            </View>
            <View>
              <InfoRow
                label={t("admin.users.createdAt")}
                value={new Date(data.created_at).toLocaleDateString(
                  i18n.language,
                )}
              />
              <InfoRow
                label={t("admin.users.emailLabel")}
                value={t(
                  data.email_verified
                    ? "admin.users.verifiedShort"
                    : "admin.users.unverifiedShort",
                )}
              />
            </View>
            <Text style={adminText.muted}>{t("admin.users.privacy")}</Text>
          </Panel>

          <View style={styles.right}>
            <Panel title={t("admin.users.usageTitle")}>
              <Meter
                label={t("admin.users.colDocuments")}
                value={ofLimit(data.document_count, docLimit)}
                share={share(data.document_count, docLimit)}
              />
              <Meter
                label={t("admin.users.colQuestions")}
                value={ofLimit(data.questions_today, qLimit)}
                share={share(data.questions_today, qLimit)}
              />
            </Panel>

            <Panel title={t("admin.users.actionsTitle")}>
              <Text style={adminText.muted}>
                {data.quota_override
                  ? t("admin.users.quotaCurrent", {
                      limit: data.quota_override.daily_limit,
                      until: data.quota_override.expires_at
                        ? new Date(
                            data.quota_override.expires_at,
                          ).toLocaleDateString(i18n.language)
                        : t("admin.users.noExpiry"),
                    })
                  : t("admin.users.quotaDefault")}
              </Text>
              <View style={styles.quotaRow}>
                <View style={styles.field}>
                  <TextField
                    label={t("admin.users.quotaLimit")}
                    value={limit}
                    onChangeText={setLimit}
                    keyboardType="number-pad"
                    testID="admin-quota-limit"
                  />
                </View>
                <View style={styles.field}>
                  <TextField
                    label={t("admin.users.quotaDays")}
                    value={days}
                    onChangeText={setDays}
                    placeholder={t("admin.users.quotaDaysHint")}
                    keyboardType="number-pad"
                    testID="admin-quota-days"
                  />
                </View>
              </View>
              <View style={adminText.row}>
                <Button
                  label={t("admin.users.quotaSave")}
                  variant="soft"
                  onPress={() => saveQuota(false)}
                  loading={setQuota.isPending}
                  testID="admin-quota-save"
                />
                {data.quota_override ? (
                  <Button
                    label={t("admin.users.quotaClear")}
                    variant="secondary"
                    onPress={() => saveQuota(true)}
                  />
                ) : null}
              </View>

              <View style={styles.divider} />

              <View style={adminText.row}>
                <Button
                  label={t("admin.users.signOut")}
                  variant="outline"
                  icon="refresh"
                  onPress={() => setAction("signOut")}
                  testID="admin-sign-out"
                />
                {data.status === "active" ? (
                  <Button
                    label={t("admin.users.block")}
                    variant="dangerOutline"
                    icon="lock"
                    onPress={() => setAction("block")}
                    testID="admin-block"
                  />
                ) : (
                  <Button
                    label={t("admin.users.unblock")}
                    variant="outline"
                    onPress={() => unblock.mutate(userId)}
                    loading={unblock.isPending}
                    testID="admin-unblock"
                  />
                )}
                <Button
                  label={t("admin.users.delete")}
                  variant="dangerOutline"
                  icon="trash"
                  onPress={() => setAction("delete")}
                  testID="admin-delete"
                />
              </View>
              <Text style={adminText.muted}>{t("admin.users.audited")}</Text>
            </Panel>
          </View>
        </View>
      ) : null}

      <ReasonDialog
        visible={action !== null}
        title={action ? t(`admin.users.confirm.${action}.title`) : ""}
        message={action ? t(`admin.users.confirm.${action}.message`) : ""}
        confirmLabel={t("common.confirm")}
        needsReason={action === "block" || action === "delete"}
        busy={block.isPending || signOut.isPending || remove.isPending}
        error={error}
        onConfirm={(reason) => void confirm(reason)}
        onClose={() => {
          setAction(null);
          setError(null);
        }}
      />
    </AdminPage>
  );
}

function Meter({
  label,
  value,
  share,
}: {
  label: string;
  value: string;
  share: number;
}) {
  return (
    <View style={styles.meter}>
      <View style={styles.meterHead}>
        <Text style={styles.meterLabel}>{label}</Text>
        <Text style={styles.meterValue}>{value}</Text>
      </View>
      <ProgressBar value={share} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  columns: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.lg,
  },
  right: { flexBasis: 380, flexGrow: 2, gap: spacing.lg, minWidth: 0 },
  who: { alignItems: "center", flexDirection: "row", gap: 14 },
  whoText: { flex: 1, gap: 6, minWidth: 0 },
  email: { color: colors.text, fontSize: 17, fontWeight: "700" },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  meter: { gap: 6 },
  meterHead: { flexDirection: "row", justifyContent: "space-between" },
  meterLabel: { color: colors.text, fontSize: 14 },
  meterValue: { color: colors.text, fontSize: 14, fontWeight: "700" },
  quotaRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  field: { flexBasis: 220, flexGrow: 1 },
  divider: { backgroundColor: colors.rowDivider, height: 1 },
});
