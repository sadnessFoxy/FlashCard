import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  colors,
  fontSize,
  radius,
  shadow,
  spacing,
  tones,
} from "../../theme/tokens";
import { usageTone, type UsageKind } from "./format";
import { useUsageCounters } from "./useUsageCounters";

const SHOWN: UsageKind[] = ["questions", "cards", "quizzes"];

/** Three small tiles with what is left today; tapping opens the profile for details. */
export function UsageStrip() {
  const { t } = useTranslation();
  const router = useRouter();
  const { counters } = useUsageCounters();
  if (!counters) return null;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={t("usage.openDetails")}
      onPress={() => router.push("/profile")}
      style={styles.strip}
      testID="usage-strip"
    >
      {SHOWN.map((kind, i) => {
        const counter = counters[kind];
        return (
          <View
            key={kind}
            style={[styles.tile, i > 0 && styles.divided]}
            testID={`usage-tile-${kind}`}
          >
            <Text style={styles.tileLabel} numberOfLines={1}>
              {t(`usage.short.${kind}`)}
            </Text>
            <Text
              style={[
                styles.tileValue,
                { color: tones[usageTone(counter)].fg },
              ]}
            >
              {counter.remaining}
              <Text style={styles.tileLimit}>/{counter.limit}</Text>
            </Text>
            <Text style={styles.tileHint}>{t("usage.leftToday")}</Text>
          </View>
        );
      })}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: "row",
    paddingVertical: spacing.md,
    ...shadow,
  },
  tile: { flex: 1, minWidth: 0, paddingHorizontal: spacing.md },
  divided: { borderLeftColor: colors.border, borderLeftWidth: 1 },
  tileLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: "500",
  },
  tileValue: { fontSize: fontSize.xl, fontWeight: "700", marginTop: 2 },
  tileLimit: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  tileHint: { color: colors.textMuted, fontSize: 11.5 },
});
