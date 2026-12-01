import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { colors, fontSize, spacing, tones } from "../../theme/tokens";
import {
  remainingShare,
  timeUntil,
  usageTone,
  USAGE_KINDS,
  type Counter,
  type UsageKind,
} from "./format";
import { useUsageCounters } from "./useUsageCounters";

// Full sentences for screen readers (the row shows a short label and a number).
const SENTENCE: Record<UsageKind, string> = {
  questions: "chat.quota",
  cards: "profile.cardSuggestionsLeft",
  quizzes: "profile.quizzesLeft",
  summaries: "profile.summariesLeft",
};

function UsageRow({ kind, counter }: { kind: UsageKind; counter: Counter }) {
  const { t } = useTranslation();
  const { fg } = tones[usageTone(counter)];
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={t(SENTENCE[kind], { ...counter })}
      testID={`usage-${kind}`}
    >
      <View style={styles.rowTop}>
        <Text style={styles.label}>{t(`usage.kinds.${kind}`)}</Text>
        <Text style={[styles.count, { color: fg }]}>
          {counter.remaining <= 0
            ? t("usage.usedUp")
            : t("usage.left", {
                remaining: counter.remaining,
                limit: counter.limit,
              })}
        </Text>
      </View>
      <ProgressBar value={remainingShare(counter)} color={fg} />
    </View>
  );
}

/** Today's AI allowance per feature, and how long until it resets. */
export function UsageCard() {
  const { t } = useTranslation();
  const { counters, resetsAt, query } = useUsageCounters();

  return (
    <Card style={styles.card} testID="usage-card">
      <Text style={styles.title} accessibilityRole="header">
        {t("profile.usageTitle")}
      </Text>
      {counters ? (
        <>
          {USAGE_KINDS.map((kind) => (
            <UsageRow key={kind} kind={kind} counter={counters[kind]} />
          ))}
          {resetsAt ? (
            <Text style={styles.reset} testID="usage-reset">
              {t("usage.resetsIn", { ...timeUntil(resetsAt) })}
            </Text>
          ) : null}
        </>
      ) : (
        <Text style={styles.reset}>
          {query.isError ? t("usage.loadError") : " "}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  title: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: "600" },
  row: { gap: 6 },
  rowTop: {
    alignItems: "baseline",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: "600" },
  count: { fontSize: fontSize.sm, fontWeight: "700" },
  reset: { color: colors.textMuted, fontSize: fontSize.xs },
});
