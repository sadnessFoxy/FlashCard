import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { nativeDriver, useReducedMotion } from "../../theme/motion";
import { colors, fontSize, radius, shadow, spacing } from "../../theme/tokens";
import type { Flashcard } from "./api";
import { shuffle } from "./shuffle";

/** One card face: label on top, the text centred and scrollable when long. */
function Face({
  label,
  text,
  hint,
  back,
}: {
  label: string;
  text: string;
  hint: string;
  back?: boolean;
}) {
  return (
    <View style={[styles.face, back && styles.faceBack]}>
      <Text style={[styles.faceLabel, back && styles.faceLabelBack]}>
        {label}
      </Text>
      <ScrollView
        style={styles.faceScroll}
        contentContainerStyle={styles.faceBody}
      >
        <Text style={[styles.faceText, back && styles.faceTextBack]}>
          {text}
        </Text>
      </ScrollView>
      <Text style={[styles.hint, back && styles.hintBack]}>{hint}</Text>
    </View>
  );
}

/**
 * Browse a deck one card at a time in random order: tap to flip to the answer,
 * previous / next to move. Browsing does not change the review schedule.
 */
export function FlipCardViewer({ cards }: { cards: Flashcard[] }) {
  const { t } = useTranslation();
  const [seed, setSeed] = useState(0);
  // Shuffle ids, not objects: a refetch with the same cards keeps the order,
  // while edited text still shows. New order on reshuffle or a changed card set.
  const idsKey = cards.map((c) => c.id).join(",");
  const orderIds = useMemo(
    () => shuffle(idsKey ? idsKey.split(",") : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed forces a new shuffle
    [idsKey, seed],
  );
  const order = useMemo(() => {
    const byId = new Map(cards.map((c) => [c.id, c]));
    return orderIds.flatMap((id) => byId.get(id) ?? []);
  }, [cards, orderIds]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const turn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (index >= order.length) setIndex(Math.max(0, order.length - 1));
  }, [index, order.length]);

  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      turn.setValue(flipped ? 1 : 0);
      return;
    }
    Animated.spring(turn, {
      toValue: flipped ? 1 : 0,
      speed: 14,
      bounciness: 5,
      useNativeDriver: nativeDriver,
    }).start();
  }, [flipped, turn, reduced]);

  const card = order[index];
  if (!card) return null;

  const go = (step: number) => {
    setFlipped(false);
    turn.setValue(0); // the next card always starts on its question
    setIndex((i) => Math.min(order.length - 1, Math.max(0, i + step)));
  };
  const reshuffle = () => {
    setFlipped(false);
    turn.setValue(0);
    setIndex(0);
    setSeed((s) => s + 1);
  };

  const frontTurn = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  const backTurn = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });
  // Only one face is ever drawn: they swap at the half turn, when the card is
  // edge-on. Some mobile browsers ignore backface-visibility for the scrolling
  // text inside a face, which showed the mirrored answer over the question.
  const frontShown = turn.interpolate({
    inputRange: [0, 0.5, 0.501, 1],
    outputRange: [1, 1, 0, 0],
  });
  const backShown = turn.interpolate({
    inputRange: [0, 0.5, 0.501, 1],
    outputRange: [0, 0, 1, 1],
  });

  return (
    <View style={styles.wrap} testID="flip-viewer">
      <View style={styles.topRow}>
        <Text style={styles.position} testID="flip-position">
          {t("cards.study.position", {
            current: index + 1,
            total: order.length,
          })}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={reshuffle}
          style={styles.shuffle}
          testID="flip-shuffle"
        >
          <Icon name="shuffle" size={16} color={colors.primary} />
          <Text style={styles.shuffleText}>{t("cards.study.shuffle")}</Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          flipped
            ? `${t("cards.study.answer")}: ${card.back}`
            : `${t("cards.study.question")}: ${card.front}`
        }
        accessibilityHint={t(
          flipped ? "cards.study.tapToSeeQuestion" : "cards.study.tapToFlip",
        )}
        accessibilityState={{ expanded: flipped }}
        onPress={() => setFlipped((f) => !f)}
        style={styles.cardArea}
        testID="flip-card"
      >
        <Animated.View
          style={[
            styles.side,
            {
              opacity: frontShown,
              transform: [{ perspective: 1200 }, { rotateY: frontTurn }],
            },
          ]}
          pointerEvents="none"
          importantForAccessibility={flipped ? "no-hide-descendants" : "auto"}
          accessibilityElementsHidden={flipped}
        >
          <Face
            label={t("cards.study.question")}
            text={card.front}
            hint={t("cards.study.tapToFlip")}
          />
        </Animated.View>
        <Animated.View
          style={[
            styles.side,
            {
              opacity: backShown,
              transform: [{ perspective: 1200 }, { rotateY: backTurn }],
            },
          ]}
          pointerEvents="none"
          importantForAccessibility={flipped ? "auto" : "no-hide-descendants"}
          accessibilityElementsHidden={!flipped}
        >
          <Face
            label={t("cards.study.answer")}
            text={card.back}
            hint={t("cards.study.tapToSeeQuestion")}
            back
          />
        </Animated.View>
      </Pressable>

      <View style={styles.nav}>
        <View style={styles.navButton}>
          <Button
            label={t("cards.study.previous")}
            icon="chevronLeft"
            variant="secondary"
            onPress={() => go(-1)}
            disabled={index === 0}
            testID="flip-prev"
          />
        </View>
        <View style={styles.navButton}>
          <Button
            label={t("cards.study.next")}
            icon="chevronRight"
            iconAfter
            onPress={() => go(1)}
            disabled={index >= order.length - 1}
            testID="flip-next"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.md, paddingBottom: spacing.lg },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  position: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  shuffle: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    minHeight: 36,
  },
  shuffleText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  // Fills the space left between the counter and the buttons, so the buttons
  // stay on screen on short phones; capped so it stays card-shaped on desktop.
  cardArea: {
    alignSelf: "center",
    flex: 1,
    maxHeight: 520,
    maxWidth: 400,
    minHeight: 220,
    width: "100%",
  },
  side: { ...StyleSheet.absoluteFillObject, backfaceVisibility: "hidden" },
  face: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg + 6,
    borderWidth: 1,
    flex: 1,
    gap: spacing.md,
    padding: spacing.lg + 4,
    ...shadow,
  },
  faceBack: { backgroundColor: colors.primary, borderColor: colors.primary },
  faceLabel: {
    color: colors.primary,
    fontSize: fontSize.xs,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  faceLabelBack: { color: colors.primaryLight },
  faceScroll: { flex: 1 },
  faceBody: { flexGrow: 1, justifyContent: "center" },
  faceText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 31,
    textAlign: "center",
  },
  faceTextBack: { color: colors.onPrimary, fontSize: 19, fontWeight: "500" },
  hint: { color: colors.textMuted, fontSize: fontSize.xs, textAlign: "center" },
  hintBack: { color: colors.primaryLight },
  nav: { flexDirection: "row", gap: spacing.md },
  navButton: { flex: 1 },
});
