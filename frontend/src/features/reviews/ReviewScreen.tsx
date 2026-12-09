import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { IconButton } from "../../components/ui/IconButton";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Button } from "../../components/ui/Button";
import { FadeIn } from "../../components/motion/FadeIn";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { colors, fontSize, radius, shadow, spacing } from "../../theme/tokens";
import type { ReviewGrade } from "./api";
import { ReviewSummary } from "./ReviewSummary";
import { useReviewSession } from "./useReviewSession";

const GRADES: {
  grade: ReviewGrade;
  variant: "danger" | "secondary" | "primary";
}[] = [
  { grade: "again", variant: "danger" },
  { grade: "hard", variant: "secondary" },
  { grade: "good", variant: "primary" },
  { grade: "easy", variant: "secondary" },
];

/** Screen 15: show the front, flip, grade. Works offline; grades sync later. */
export function ReviewScreen({
  spaceId,
  deckId,
}: {
  spaceId: string;
  deckId?: string;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const { due, session, card, finished, sync, flip, grade } = useReviewSession(
    spaceId,
    deckId,
  );
  const leave = () =>
    router.canGoBack() ? router.back() : router.replace("/spaces");

  let body: ReactNode;
  if (due.isPending) {
    body = <ActivityIndicator color={colors.primary} testID="review-loading" />;
  } else if (due.isError) {
    body = <Text style={styles.muted}>{t("review.loadError")}</Text>;
  } else if (session.queue.length === 0) {
    body = (
      <View style={styles.empty} testID="review-nothing-due">
        <Text style={styles.emptyTitle}>{t("review.nothingDueTitle")}</Text>
        <Text style={styles.muted}>{t("review.nothingDueHint")}</Text>
      </View>
    );
  } else if (finished || !card) {
    body = <ReviewSummary session={session} sync={sync} onDone={leave} />;
  } else {
    body = (
      <>
        <View style={styles.progress}>
          <Text style={styles.muted} testID="review-progress">
            {t("review.progress", {
              current: session.index + 1,
              total: session.queue.length,
            })}
          </Text>
          <ProgressBar value={session.index / session.queue.length} />
        </View>
        {/* Keyed by card: each new card slides in. */}
        <FadeIn key={card.id} style={styles.card}>
          <Text style={styles.side}>{t("cards.study.question")}</Text>
          <Text style={styles.front} testID="review-front">
            {card.front}
          </Text>
          {session.flipped ? (
            <FadeIn style={styles.answer}>
              <View style={styles.divider} />
              <Text style={styles.side}>{t("cards.study.answer")}</Text>
              <Text style={styles.back} testID="review-back">
                {card.back}
              </Text>
            </FadeIn>
          ) : null}
        </FadeIn>
        {session.flipped ? (
          <FadeIn style={styles.grades}>
            <Text style={styles.muted}>{t("review.howWell")}</Text>
            <View style={styles.gradeRow}>
              {GRADES.map(({ grade: g, variant }) => (
                <View key={g} style={styles.gradeButton}>
                  <Button
                    label={t(`review.grades.${g}`)}
                    variant={variant}
                    onPress={() => grade(g)}
                    testID={`review-grade-${g}`}
                  />
                </View>
              ))}
            </View>
          </FadeIn>
        ) : (
          <Button
            label={t("review.flip")}
            icon="refresh"
            onPress={flip}
            testID="review-flip"
          />
        )}
      </>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t("common.back")}
          onPress={leave}
          testID="screen-back"
        />
        <Text style={styles.title} accessibilityRole="header">
          {t("review.title")}
        </Text>
        <View style={styles.topBarSpacer} />
      </View>
      {body}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topBar: { alignItems: "center", alignSelf: "stretch", flexDirection: "row" },
  topBarSpacer: { width: 44 },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: "700",
    textAlign: "center",
  },
  progress: { gap: spacing.sm },
  side: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  answer: { gap: spacing.md },
  container: {
    alignSelf: "center",
    gap: spacing.lg,
    maxWidth: 720,
    padding: spacing.xl,
    width: "100%",
  },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
  empty: { alignItems: "center", gap: spacing.sm, padding: spacing.xxl },
  emptyTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: "600" },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg + 4,
    borderWidth: 1,
    gap: spacing.md,
    minHeight: 240,
    padding: spacing.xl,
    ...shadow,
  },
  front: { color: colors.text, fontSize: fontSize.xl, fontWeight: "600" },
  divider: { backgroundColor: colors.border, height: 1 },
  back: { color: colors.text, fontSize: fontSize.md, lineHeight: 22 },
  grades: { gap: spacing.sm },
  gradeRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  gradeButton: { flexGrow: 1 },
});
