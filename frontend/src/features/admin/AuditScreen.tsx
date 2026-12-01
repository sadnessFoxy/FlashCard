import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { ChipGroup } from "../../components/ui/ChipGroup";
import { Icon, type IconName } from "../../components/ui/Icon";
import { colors, spacing } from "../../theme/tokens";
import { AdminPage } from "./AdminPage";
import type { AdminAuditEntry } from "./api";
import { useAudit } from "./hooks";
import { adminText, Cell, Code, DataTable } from "./parts";

const ACTIONS: { value: string; icon: IconName }[] = [
  { value: "settings.update", icon: "sliders" },
  { value: "user.block", icon: "lock" },
  { value: "user.unblock", icon: "lock" },
  { value: "user.sign_out", icon: "logout" },
  { value: "user.quota", icon: "message" },
  { value: "user.delete", icon: "trash" },
  { value: "document.retry", icon: "refresh" },
];
const ICON_OF = Object.fromEntries(ACTIONS.map((a) => [a.value, a.icon]));

/** i18n keys cannot contain dots. */
const actionKey = (action: string) =>
  `admin.audit.action.${action.replace(/\./g, "_")}`;

/** Screen 25: the audit log, read only (A7). */
export function AuditScreen() {
  const { t, i18n } = useTranslation();
  const [action, setAction] = useState("ALL");
  const entries = useAudit(action === "ALL" ? null : action);

  /** {"max_pages": 250} -> "Số trang tối đa: 250" (unknown keys stay as they are). */
  const show = (value: Record<string, unknown> | null | undefined) =>
    value
      ? Object.entries(value)
          .map(
            ([k, v]) =>
              `${t(`admin.settings.${k}`, { defaultValue: k })}: ${String(v)}`,
          )
          .join(", ")
      : "—";

  const target = (e: AdminAuditEntry) =>
    e.target_type === "settings"
      ? t("admin.audit.wholeSystem")
      : (e.target_id ?? "—");

  return (
    <AdminPage
      title={t("admin.audit.title")}
      subtitle={t("admin.audit.subtitle")}
      error={entries.isError}
    >
      <ChipGroup
        options={[
          { value: "ALL", label: t("admin.documents.all") },
          ...ACTIONS.map((a) => ({
            value: a.value,
            label: t(actionKey(a.value), { defaultValue: a.value }),
          })),
        ]}
        value={action}
        onChange={setAction}
        testID="admin-audit-filter"
      />
      <DataTable
        columns={[
          { key: "time", label: t("admin.audit.colTime"), flex: 1.3 },
          { key: "actor", label: t("admin.audit.colActor"), flex: 1.8 },
          { key: "action", label: t("admin.audit.colAction"), flex: 1.6 },
          { key: "target", label: t("admin.audit.colTarget"), flex: 1.8 },
          { key: "detail", label: t("admin.audit.colDetail"), flex: 2.4 },
        ]}
        minWidth={860}
        rows={entries.data?.items ?? []}
        rowKey={(e) => e.id}
        rowTestID={(e) => `admin-audit-${e.id}`}
        empty={entries.data ? t("admin.audit.empty") : undefined}
        renderCell={(e, key) => {
          switch (key) {
            case "time":
              return (
                <Cell muted>
                  {new Date(e.created_at).toLocaleString(i18n.language)}
                </Cell>
              );
            case "actor":
              return <Cell>{e.actor_email}</Cell>;
            case "action":
              return (
                <View style={styles.action}>
                  <Icon
                    name={ICON_OF[e.action] ?? "clipboard"}
                    size={16}
                    color={colors.primary}
                  />
                  <Cell strong>
                    {t(actionKey(e.action), { defaultValue: e.action })}
                  </Cell>
                </View>
              );
            case "target":
              return <Cell>{target(e)}</Cell>;
            default:
              return (
                <View style={styles.detail}>
                  {e.before || e.after ? (
                    <View style={styles.change}>
                      <Code>{show(e.before)}</Code>
                      <Text style={adminText.muted}>→</Text>
                      <Code>{show(e.after)}</Code>
                    </View>
                  ) : null}
                  {e.reason ? (
                    <Text style={adminText.muted}>
                      {t("admin.reason")}: {e.reason}
                    </Text>
                  ) : null}
                </View>
              );
          }
        }}
      />
      <View style={styles.note}>
        <Icon name="lock" size={16} color={colors.textMuted} />
        <Text style={adminText.muted}>{t("admin.audit.readOnly")}</Text>
      </View>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  action: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  detail: { gap: spacing.xs },
  change: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  note: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
});
