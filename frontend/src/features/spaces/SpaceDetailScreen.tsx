import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { ApiError } from "../../api/errors";
import { Button } from "../../components/ui/Button";
import { ActionSheet } from "../../components/ui/ActionSheet";
import type { IconName } from "../../components/ui/Icon";
import { IconButton } from "../../components/ui/IconButton";
import { SegmentedTabs } from "../../components/ui/SegmentedTabs";
import { colors, fontSize, spacing } from "../../theme/tokens";
import { ChatTab } from "../chat/ChatTab";
import { DocumentsTab } from "../documents/DocumentsTab";
import { DecksTab } from "../flashcards/DecksTab";
import { QuizzesTab } from "../quizzes/QuizzesTab";
import { useDeleteSpace, useRenameSpace, useSpace } from "./hooks";
import { DeleteSpaceDialog, SpaceNameDialog } from "./SpaceDialogs";

const TABS = ["documents", "chat", "cards", "quizzes"] as const;
export type SpaceTab = (typeof TABS)[number];

const TAB_ICONS: Record<SpaceTab, IconName> = {
  documents: "document",
  chat: "message",
  cards: "cards",
  quizzes: "quiz",
};

export function isSpaceTab(value: unknown): value is SpaceTab {
  return TABS.includes(value as SpaceTab);
}

interface Props {
  id: string;
  initialTab?: SpaceTab | undefined;
  /** Conversation to open in the chat tab (from the history screen). */
  conversationId?: string | undefined;
}

export function SpaceDetailScreen({ id, initialTab, conversationId }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const space = useSpace(id);
  const rename = useRenameSpace();
  const remove = useDeleteSpace();
  const [tab, setTab] = useState<SpaceTab>(initialTab ?? "documents");
  // The history screen navigates back here with new params; follow them.
  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab, conversationId]);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const backToList = () => router.replace("/spaces");

  if (space.isPending) {
    return (
      <View style={styles.center} testID="space-loading">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (space.isError) {
    const missing =
      space.error instanceof ApiError && space.error.code === "NOT_FOUND";
    return (
      <View style={styles.center} testID="space-missing">
        <Text style={styles.muted}>
          {t(missing ? "spaces.notFound" : "spaces.loadError")}
        </Text>
        <Button
          label={t("spaces.backToList")}
          variant="secondary"
          onPress={backToList}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t("spaces.backToList")}
          onPress={backToList}
          testID="space-back"
        />
        <Text
          style={styles.title}
          accessibilityRole="header"
          numberOfLines={1}
          testID="space-title"
        >
          {space.data.name}
        </Text>
        <IconButton
          icon="more"
          label={t("spaces.options")}
          onPress={() => setMenuOpen(true)}
          testID="space-options"
        />
      </View>

      <ActionSheet
        visible={menuOpen}
        title={space.data.name}
        cancelLabel={t("common.cancel")}
        onClose={() => setMenuOpen(false)}
        testID="space-menu"
        actions={[
          {
            label: t("spaces.rename"),
            icon: "edit",
            onPress: () => setRenaming(true),
            testID: "space-rename",
          },
          {
            label: t("common.delete"),
            icon: "trash",
            destructive: true,
            onPress: () => setDeleting(true),
            testID: "space-delete",
          },
        ]}
      />

      <SegmentedTabs
        options={TABS.map((key) => ({
          value: key,
          label: t(`spaces.tabs.${key}`),
          icon: TAB_ICONS[key],
        }))}
        value={tab}
        onChange={setTab}
      />

      {tab === "documents" ? (
        <DocumentsTab spaceId={id} />
      ) : tab === "chat" ? (
        <ChatTab
          key={conversationId ?? "latest"}
          spaceId={id}
          initialConversationId={conversationId}
        />
      ) : tab === "cards" ? (
        <DecksTab spaceId={id} />
      ) : (
        <QuizzesTab spaceId={id} />
      )}

      <SpaceNameDialog
        visible={renaming}
        mode="rename"
        initialName={space.data.name}
        onSubmit={(name) => rename.mutateAsync({ id, name })}
        onClose={() => setRenaming(false)}
      />
      <DeleteSpaceDialog
        spaceName={deleting ? space.data.name : null}
        onConfirm={async () => {
          await remove.mutateAsync(id);
          backToList();
        }}
        onClose={() => setDeleting(false)}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    width: "100%",
  },
  center: {
    alignItems: "center",
    flex: 1,
    gap: spacing.md,
    justifyContent: "center",
    padding: spacing.xl,
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
  },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: "700",
    textAlign: "center",
  },
  muted: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: "center",
  },
});
