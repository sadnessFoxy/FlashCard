import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { Avatar } from "../../components/ui/Avatar";
import { Badge } from "../../components/ui/Badge";
import { Icon } from "../../components/ui/Icon";
import { TextField } from "../../components/ui/TextField";
import { colors, spacing } from "../../theme/tokens";
import { AdminPage } from "./AdminPage";
import type { AdminUser } from "./api";
import { useAdminSettings, useAdminUsers } from "./hooks";
import { Cell, DataTable } from "./parts";

/** Today's question limit for a user: their own override, else the default. */
export function questionLimit(
  user: AdminUser,
  defaultLimit: unknown,
): number | null {
  if (user.quota_override?.daily_limit != null)
    return user.quota_override.daily_limit;
  return typeof defaultLimit === "number" ? defaultLimit : null;
}

/** "a/b", or just "a" when the limit is unknown. */
export const ofLimit = (value: number, limit: unknown) =>
  typeof limit === "number" ? `${value}/${limit}` : String(value);

/** Status badge: blocked, unverified or active. */
export function UserStatusBadge({ user }: { user: AdminUser }) {
  const { t } = useTranslation();
  if (user.status === "blocked")
    return (
      <Badge
        label={t("admin.users.status.blocked")}
        tone="danger"
        icon="lock"
      />
    );
  if (!user.email_verified)
    return <Badge label={t("admin.users.unverifiedShort")} tone="warning" />;
  return <Badge label={t("admin.users.status.active")} tone="success" />;
}

/** Screen 21: users with sign-in methods, status, documents and today's usage (A3). */
export function UsersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const users = useAdminUsers(query);
  const settings = useAdminSettings();
  const values = settings.data?.values ?? {};
  const items = users.data?.items ?? [];
  const blocked = items.filter((u) => u.status === "blocked").length;

  return (
    <AdminPage
      title={t("admin.users.title")}
      subtitle={
        users.data
          ? t("admin.users.summary", { count: users.data.total, blocked })
          : undefined
      }
      error={users.isError}
    >
      <View style={styles.search}>
        <TextField
          label={t("admin.users.search")}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          icon="search"
          placeholder="ten@example.com"
          testID="admin-users-search"
        />
      </View>
      <DataTable
        columns={[
          { key: "user", label: t("admin.users.colUser"), flex: 3 },
          { key: "methods", label: t("admin.users.colMethods"), flex: 1.2 },
          { key: "status", label: t("admin.users.colStatus"), flex: 1.4 },
          { key: "docs", label: t("admin.users.colDocuments"), flex: 1 },
          { key: "questions", label: t("admin.users.colQuestions"), flex: 1 },
          { key: "go", label: "", flex: 0.4 },
        ]}
        rows={items}
        rowKey={(u) => u.id}
        rowTestID={(u) => `admin-user-${u.id}`}
        empty={users.data ? t("admin.users.empty") : undefined}
        onRowPress={(u) =>
          router.push({
            pathname: "/admin/users/[userId]",
            params: { userId: u.id },
          })
        }
        renderCell={(u, key) => {
          switch (key) {
            case "user":
              return (
                <View style={styles.who}>
                  <Avatar email={u.email} size={32} />
                  <Text style={styles.email} numberOfLines={1}>
                    {u.email}
                  </Text>
                  {u.role === "admin" ? (
                    <Badge label={t("admin.users.admin")} tone="primary" />
                  ) : null}
                </View>
              );
            case "methods":
              return (
                <Cell muted>
                  {u.sign_in_methods
                    .map((m) => t(`admin.users.method.${m}`))
                    .join(", ") || "—"}
                </Cell>
              );
            case "status":
              return <UserStatusBadge user={u} />;
            case "docs":
              return (
                <Cell>
                  {ofLimit(u.document_count, values.max_documents_per_user)}
                </Cell>
              );
            case "questions":
              return (
                <Cell>
                  {ofLimit(
                    u.questions_today,
                    questionLimit(u, values.user_daily_query_limit),
                  )}
                </Cell>
              );
            default:
              return (
                <Icon name="chevronRight" size={18} color={colors.textMuted} />
              );
          }
        }}
      />
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  search: { maxWidth: 420 },
  who: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  email: { color: colors.text, flexShrink: 1, fontSize: 14, fontWeight: "600" },
});
