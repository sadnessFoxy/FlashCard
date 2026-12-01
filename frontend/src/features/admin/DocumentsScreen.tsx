import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { colors, spacing, type Tone } from "../../theme/tokens";
import { AdminPage } from "./AdminPage";
import { useAdminDocuments, useOverview, useRetryDocument } from "./hooks";
import { adminText, Cell, Code, DataTable, FilterTile } from "./parts";
import { STATUS_TONE } from "./statusColors";

const FILTERS: { value: string; tone: Tone }[] = [
  { value: "ALL", tone: "neutral" },
  { value: "PROCESSING", tone: "primary" },
  { value: "QUEUED", tone: "neutral" },
  { value: "PAUSED_QUOTA", tone: "warning" },
  { value: "FAILED", tone: "danger" },
  { value: "READY", tone: "success" },
];
const RETRYABLE = new Set(["FAILED", "PAUSED_QUOTA"]);

/** Screen 23: documents and their latest job, retry failed or paused ones (A4). */
export function DocumentsScreen() {
  const { t, i18n } = useTranslation();
  const [filter, setFilter] = useState("FAILED");
  const documents = useAdminDocuments(filter === "ALL" ? null : filter);
  const counts = useOverview().data?.documents_by_status;
  const retry = useRetryDocument();

  const countOf = (value: string) =>
    counts
      ? value === "ALL"
        ? Object.values(counts).reduce((a, b) => a + b, 0)
        : (counts[value] ?? 0)
      : undefined;
  const label = (value: string) =>
    value === "ALL" ? t("admin.documents.all") : t(`documents.status.${value}`);

  return (
    <AdminPage
      title={t("admin.documents.title")}
      subtitle={t("admin.documents.subtitle")}
      error={documents.isError}
    >
      <View style={styles.tiles} accessibilityRole="tablist">
        {FILTERS.map((f) => (
          <FilterTile
            key={f.value}
            label={label(f.value)}
            count={countOf(f.value)}
            tone={f.tone}
            selected={filter === f.value}
            onPress={() => setFilter(f.value)}
            testID={`admin-doc-filter-${f.value}`}
          />
        ))}
      </View>

      <Text style={styles.listTitle}>
        {label(filter)}
        {documents.data ? ` (${documents.data.items.length})` : ""}
      </Text>

      <DataTable
        columns={[
          { key: "doc", label: t("admin.documents.colDocument"), flex: 3 },
          { key: "status", label: t("admin.documents.colStatus"), flex: 1.3 },
          { key: "reason", label: t("admin.documents.colReason"), flex: 1.8 },
          { key: "updated", label: t("admin.documents.colUpdated"), flex: 1.4 },
          { key: "action", label: "", flex: 1.1 },
        ]}
        minWidth={760}
        rows={documents.data?.items ?? []}
        rowKey={(d) => d.id}
        rowTestID={(d) => `admin-doc-${d.id}`}
        empty={documents.data ? t("admin.documents.empty") : undefined}
        renderCell={(doc, key) => {
          switch (key) {
            case "doc":
              return (
                <View style={styles.docCell}>
                  <Cell strong>{doc.filename}</Cell>
                  <Text style={adminText.small} numberOfLines={1}>
                    {doc.owner_email} · {doc.file_kind.toUpperCase()}
                    {doc.text_source === "ai_ocr" ? " (scan)" : ""} ·{" "}
                    {t("documents.detail.pages", { count: doc.page_count })}
                  </Text>
                </View>
              );
            case "status":
              return (
                <Badge
                  label={t(`documents.status.${doc.status}`)}
                  tone={STATUS_TONE[doc.status] ?? "neutral"}
                />
              );
            case "reason": {
              const code = doc.error_code ?? doc.last_job?.last_error_code;
              return (
                <View style={styles.docCell}>
                  {code ? (
                    <Code tone={doc.status === "FAILED" ? "danger" : "warning"}>
                      {code}
                    </Code>
                  ) : (
                    <Text style={adminText.muted}>—</Text>
                  )}
                  {doc.last_job ? (
                    <Text style={adminText.small}>
                      {t("admin.documents.attempts", {
                        count: doc.last_job.attempts,
                      })}
                    </Text>
                  ) : null}
                </View>
              );
            }
            case "updated":
              return (
                <Cell muted>
                  {new Date(doc.updated_at).toLocaleString(i18n.language)}
                </Cell>
              );
            default:
              return RETRYABLE.has(doc.status) ? (
                <Button
                  label={t("documents.retry")}
                  variant="outline"
                  onPress={() => retry.mutate(doc.id)}
                  loading={retry.isPending && retry.variables === doc.id}
                  testID={`admin-retry-${doc.id}`}
                />
              ) : null;
          }
        }}
      />
      <Text style={adminText.muted}>{t("admin.documents.privacy")}</Text>
    </AdminPage>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  listTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  docCell: { gap: 3 },
});
