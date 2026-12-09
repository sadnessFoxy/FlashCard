import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon, LogoMark } from "../../components/ui/Icon";
import { colors, fontSize, radius, shadow, spacing } from "../../theme/tokens";
import type { Citation, Message } from "./api";
import { pagesLabel } from "./labels";

export function UserBubble({ text }: { text: string }) {
  return (
    <View style={[styles.bubble, styles.user]}>
      <Text style={styles.userText}>{text}</Text>
    </View>
  );
}

interface AnswerProps {
  mode: Message["mode"];
  status: Message["status"];
  text: string;
  citations: Citation[];
  /** `USER_QUOTA_EXCEEDED` on a passages-only answer: the learner is out of questions. */
  errorCode?: string | null | undefined;
  onOpenCitation: (c: Citation) => void;
  /** Offered on finished answers: make flashcards from this answer. */
  onMakeCards?: (() => void) | undefined;
}

export function AnswerBubble(props: AnswerProps) {
  const { t } = useTranslation();
  const showChips = props.mode === "answer" && props.citations.length > 0;
  const canMakeCards =
    props.onMakeCards && props.mode === "answer" && props.status === "complete";
  return (
    <View style={styles.answerRow}>
      <LogoMark size={28} />
      <View style={[styles.bubble, styles.answer]} testID="chat-answer">
        <AnswerBody {...props} />
        {showChips ? (
          <CitationChips
            citations={props.citations}
            onOpen={props.onOpenCitation}
          />
        ) : null}
        {canMakeCards ? (
          <Pressable
            accessibilityRole="button"
            onPress={props.onMakeCards}
            style={styles.makeCards}
            testID="answer-make-cards"
          >
            <Icon name="cards" size={14} color={colors.primary} />
            <Text style={styles.makeCardsText}>
              {t("cards.fromAnswerAction")}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function AnswerBody({
  mode,
  status,
  text,
  citations,
  errorCode,
  onOpenCitation,
}: AnswerProps): ReactNode {
  const { t } = useTranslation();
  if (mode === "not_found") {
    return <Text style={styles.text}>{t("chat.notFound")}</Text>;
  }
  if (mode === "retrieval_only") {
    return (
      <>
        <Text style={styles.notice} testID="retrieval-only-notice">
          {errorCode === "USER_QUOTA_EXCEEDED"
            ? t("chat.retrievalOnlyQuota")
            : t("chat.retrievalOnly")}
        </Text>
        {citations.map((c) => (
          <Pressable
            key={c.index}
            onPress={() => onOpenCitation(c)}
            style={styles.passage}
            accessibilityRole="button"
          >
            <Text style={styles.passageTitle}>
              [{c.index}] {c.document_name} · {pagesLabel(c, t)}
            </Text>
            <Text style={styles.text} numberOfLines={4}>
              {c.snippet}
            </Text>
          </Pressable>
        ))}
      </>
    );
  }
  if (status === "pending" && text === "") {
    return <Text style={styles.muted}>{t("chat.thinking")}</Text>;
  }
  if (status === "error" && text === "") {
    return <Text style={styles.notice}>{t("chat.failed")}</Text>;
  }
  return (
    <>
      <Text style={styles.text}>{text}</Text>
      {status === "partial" ? (
        <Text style={styles.notice}>{t("chat.partial")}</Text>
      ) : null}
    </>
  );
}

function CitationChips({
  citations,
  onOpen,
}: {
  citations: Citation[];
  onOpen: (c: Citation) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.chips}>
      {citations.map((c) => (
        <Pressable
          key={c.index}
          onPress={() => onOpen(c)}
          style={styles.chip}
          accessibilityRole="button"
          testID={`citation-${c.index}`}
        >
          <Icon name="document" size={14} color={colors.primary} />
          <Text style={styles.chipText} numberOfLines={1}>
            [{c.index}] {c.document_name} · {pagesLabel(c, t)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { gap: spacing.sm, paddingHorizontal: 15, paddingVertical: 11 },
  user: {
    alignSelf: "flex-end",
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    borderBottomRightRadius: 4,
    maxWidth: "82%",
  },
  userText: { color: colors.onPrimary, fontSize: fontSize.md, lineHeight: 22 },
  answerRow: { alignItems: "flex-start", flexDirection: "row", gap: 10 },
  answer: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
    ...shadow,
  },
  text: { color: colors.text, fontSize: fontSize.md, lineHeight: 24 },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
  notice: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontStyle: "italic",
  },
  passage: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    gap: spacing.xs,
    padding: spacing.sm,
  },
  passageTitle: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  chip: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    flexDirection: "row",
    gap: 6,
    maxWidth: 260,
    minHeight: 32,
    paddingHorizontal: 10,
  },
  chipText: {
    color: colors.primary,
    flexShrink: 1,
    fontSize: 12.5,
    fontWeight: "600",
  },
  makeCards: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 6,
    minHeight: 32,
  },
  makeCardsText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
});
