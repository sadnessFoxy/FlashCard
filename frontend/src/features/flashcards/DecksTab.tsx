import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "../../components/ui/EmptyState";
import { FadeIn } from "../../components/motion/FadeIn";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Icon } from "../../components/ui/Icon";
import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import type { Deck } from "./api";
import { DeckNameDialog } from "./DeckNameDialog";
import { useCreateDeck, useDecks } from "./hooks";

/** Screen 12: the decks of a space with card and due counts. */
export function DecksTab({ spaceId }: { spaceId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const decks = useDecks(spaceId);
  const create = useCreateDeck(spaceId);
  const [creating, setCreating] = useState(false);

  const openDeck = (deck: Deck) =>
    router.push({
      pathname: "/spaces/decks/[deckId]",
      params: { deckId: deck.id },
    });

  if (decks.isPending) {
    return <ActivityIndicator color={colors.primary} testID="decks-loading" />;
  }
  if (decks.isError) {
    return <Text style={styles.muted}>{t("cards.loadError")}</Text>;
  }

  const totalDue = decks.data.items.reduce((sum, d) => sum + d.due_count, 0);

  return (
    <View style={styles.container}>
      {totalDue > 0 ? (
        <Button
          label={t("review.startAll", { count: totalDue })}
          onPress={() =>
            router.push({ pathname: "/spaces/review", params: { spaceId } })
          }
          testID="decks-review"
        />
      ) : null}
      <Button
        label={t("cards.newDeck")}
        icon="plus"
        variant={totalDue > 0 ? "outline" : "primary"}
        onPress={() => setCreating(true)}
        testID="decks-create"
      />
      {decks.data.items.length === 0 ? (
        <EmptyState
          icon="cards"
          title={t("cards.emptyTitle")}
          hint={t("cards.emptyHint")}
          testID="decks-empty"
        />
      ) : (
        decks.data.items.map((deck, index) => (
          <FadeIn key={deck.id} index={index}>
            <Card
              style={styles.row}
              onPress={() => openDeck(deck)}
              testID={`deck-${deck.id}`}
            >
              <View style={styles.deckIcon}>
                <Icon name="cards" size={22} color={colors.primary} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.name} numberOfLines={2}>
                  {deck.name}
                </Text>
                <Text style={styles.muted}>
                  {t("cards.cardCount", { count: deck.card_count })}
                  {" · "}
                  {deck.due_count > 0
                    ? t("cards.dueCount", { count: deck.due_count })
                    : t("cards.nothingDue")}
                </Text>
              </View>
              <Icon name="chevronRight" size={18} color={colors.textMuted} />
            </Card>
          </FadeIn>
        ))
      )}

      <DeckNameDialog
        visible={creating}
        title={t("cards.newDeck")}
        onSubmit={async (name) => {
          const deck = await create.mutateAsync(name);
          openDeck(deck);
        }}
        onClose={() => setCreating(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
  },
  deckIcon: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  rowText: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: fontSize.md, fontWeight: "600" },
});
