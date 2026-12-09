import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";

import { FadeIn } from "../../components/motion/FadeIn";
import { ActionSheet } from "../../components/ui/ActionSheet";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Icon } from "../../components/ui/Icon";
import { IconButton } from "../../components/ui/IconButton";
import {
  colors,
  fontSize,
  radius,
  spacing,
  tones,
  type Tone,
} from "../../theme/tokens";
import type { Space } from "./api";
import {
  useCreateSpace,
  useDeleteSpace,
  useRenameSpace,
  useSpaces,
} from "./hooks";
import { UsageStrip } from "../usage/UsageStrip";
import { DeleteSpaceDialog, SpaceNameDialog } from "./SpaceDialogs";

const SPACE_TONES: Tone[] = ["primary", "amber", "indigo"];

/** Tinted folder tile; the tint rotates so neighbouring spaces look different. */
function SpaceIcon({ index }: { index: number }) {
  const { bg, fg } =
    tones[SPACE_TONES[index % SPACE_TONES.length] ?? "primary"];
  return (
    <View style={[styles.spaceIcon, { backgroundColor: bg }]}>
      <Icon name="folder" size={24} color={fg} />
    </View>
  );
}

export function SpacesScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const spaces = useSpaces();
  const create = useCreateSpace();
  const rename = useRenameSpace();
  const remove = useDeleteSpace();

  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Space | null>(null);
  const [deleting, setDeleting] = useState<Space | null>(null);
  const [acting, setActing] = useState<Space | null>(null);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(i18n.language);

  function renderBody() {
    if (spaces.isPending) {
      return (
        <View style={styles.center} testID="spaces-loading">
          <ActivityIndicator color={colors.primary} />
        </View>
      );
    }
    if (spaces.isError) {
      return (
        <View style={styles.center} testID="spaces-error">
          <Text style={styles.muted}>{t("spaces.loadError")}</Text>
          <Button
            label={t("common.retry")}
            variant="secondary"
            onPress={() => void spaces.refetch()}
          />
        </View>
      );
    }
    if (spaces.data.length === 0) {
      return (
        <View style={styles.center} testID="spaces-empty">
          <Text style={styles.emptyTitle}>{t("spaces.emptyTitle")}</Text>
          <Text style={styles.muted}>{t("spaces.emptyHint")}</Text>
          <Button
            label={t("spaces.createFirst")}
            onPress={() => setCreating(true)}
          />
        </View>
      );
    }
    return (
      <FlatList
        data={spaces.data}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <FadeIn index={index}>
            <Card style={styles.card} testID={`space-${item.id}`}>
              <Pressable
                accessibilityRole="link"
                onPress={() =>
                  router.push({
                    pathname: "/spaces/[id]",
                    params: { id: item.id },
                  })
                }
                style={styles.cardMain}
              >
                <SpaceIcon index={index} />
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.meta}>
                    {t("spaces.documentCount", { count: item.document_count })}
                    {" · "}
                    {t("spaces.updatedAt", {
                      date: formatDate(item.updated_at),
                    })}
                  </Text>
                  {item.due_card_count > 0 ? (
                    <View style={styles.badges}>
                      <Badge
                        label={t("spaces.dueCount", {
                          count: item.due_card_count,
                        })}
                        tone="due"
                        icon="cards"
                      />
                    </View>
                  ) : null}
                </View>
              </Pressable>
              <IconButton
                icon="more"
                variant="plain"
                label={t("spaces.optionsFor", { name: item.name })}
                onPress={() => setActing(item)}
                testID={`space-${item.id}-more`}
              />
            </Card>
          </FadeIn>
        )}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {t("tabs.spaces")}
      </Text>
      <UsageStrip />

      <View style={styles.body}>{renderBody()}</View>

      {spaces.data && spaces.data.length > 0 && (
        <Button
          label={t("spaces.create")}
          icon="plus"
          onPress={() => setCreating(true)}
          testID="spaces-create"
        />
      )}

      <ActionSheet
        visible={acting !== null}
        title={acting?.name}
        cancelLabel={t("common.cancel")}
        onClose={() => setActing(null)}
        testID="space-actions"
        actions={[
          {
            label: t("spaces.rename"),
            icon: "edit",
            onPress: () => setRenaming(acting),
            testID: "space-rename",
          },
          {
            label: t("common.delete"),
            icon: "trash",
            destructive: true,
            onPress: () => setDeleting(acting),
            testID: "space-delete",
          },
        ]}
      />
      <SpaceNameDialog
        visible={creating}
        mode="create"
        onSubmit={(name) => create.mutateAsync(name)}
        onClose={() => setCreating(false)}
      />
      <SpaceNameDialog
        visible={renaming !== null}
        mode="rename"
        initialName={renaming?.name ?? ""}
        onSubmit={(name) =>
          rename.mutateAsync({ id: renaming?.id ?? "", name })
        }
        onClose={() => setRenaming(null)}
      />
      <DeleteSpaceDialog
        spaceName={deleting?.name ?? null}
        onConfirm={() => remove.mutateAsync(deleting?.id ?? "")}
        onClose={() => setDeleting(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    flex: 1,
    gap: spacing.md,
    maxWidth: 720,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg + 4,
    paddingTop: spacing.xl,
    width: "100%",
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  body: { flex: 1 },
  center: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  emptyTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "600" },
  muted: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: "center",
  },
  list: { gap: spacing.md, paddingBottom: spacing.md },
  card: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    paddingRight: spacing.sm,
  },
  cardMain: { alignItems: "center", flex: 1, flexDirection: "row", gap: 14 },
  spaceIcon: {
    alignItems: "center",
    borderRadius: radius.md + 2,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  cardText: { flex: 1, gap: 2 },
  cardTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "700" },
  meta: { color: colors.textMuted, fontSize: fontSize.sm },
  badges: { flexDirection: "row", marginTop: spacing.xs },
});
