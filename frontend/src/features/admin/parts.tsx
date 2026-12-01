import type { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { Card } from "../../components/ui/Card";
import { Icon, type IconName } from "../../components/ui/Icon";
import {
  colors,
  fontSize,
  radius,
  spacing,
  tones,
  type Tone,
} from "../../theme/tokens";

/** Number tile of the overview: label, icon in a tinted square, big value, hint. */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  testID,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: IconName;
  tone?: Tone;
  testID?: string;
}) {
  const { bg, fg } = tones[tone];
  return (
    <Card style={styles.stat} testID={testID}>
      <View style={styles.statHead}>
        <Text style={styles.statLabel}>{label}</Text>
        <View style={[styles.statIcon, { backgroundColor: bg }]}>
          <Icon name={icon} size={18} color={fg} />
        </View>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      {hint ? <Text style={styles.statHint}>{hint}</Text> : null}
    </Card>
  );
}

/** White card with a bold title and an optional note on the right. */
export function Panel({
  title,
  aside,
  children,
  grow = 1,
  basis,
  testID,
}: {
  title?: string;
  aside?: ReactNode;
  children: ReactNode;
  grow?: number;
  /** Width to start from inside a wrapping row; leave out in a column. */
  basis?: number;
  testID?: string;
}) {
  return (
    <Card
      style={[
        styles.panel,
        basis !== undefined && { flexBasis: basis, flexGrow: grow },
      ]}
      testID={testID}
    >
      {title ? (
        <View style={styles.panelHead}>
          <Text style={styles.panelTitle}>{title}</Text>
          {aside}
        </View>
      ) : null}
      {children}
    </Card>
  );
}

/** Wrapping row of cards. */
export function Grid({ children }: { children: ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

/** "Label ........ value" line inside a panel. */
export function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      {typeof value === "string" || typeof value === "number" ? (
        <Text style={styles.infoValue}>{value}</Text>
      ) : (
        value
      )}
    </View>
  );
}

/** Small filter tile showing a status and its count; selected gets the tone's colours. */
export function FilterTile({
  label,
  count,
  tone = "neutral",
  selected,
  onPress,
  testID,
}: {
  label: string;
  count?: number;
  tone?: Tone;
  selected: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const { bg, fg } = tones[tone];
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.tile,
        selected && { backgroundColor: bg, borderColor: fg, borderWidth: 2 },
      ]}
      testID={testID}
    >
      <Text style={[styles.tileLabel, { color: fg }]}>{label}</Text>
      {count !== undefined ? (
        <Text style={styles.tileCount}>{count}</Text>
      ) : null}
    </Pressable>
  );
}

export interface Column {
  key: string;
  label: string;
  /** Relative width. */
  flex?: number;
}

/** Table in a card that scrolls sideways on narrow screens. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  renderCell,
  onRowPress,
  rowTestID,
  minWidth = 640,
  empty,
}: {
  columns: Column[];
  rows: T[];
  rowKey: (row: T) => string;
  renderCell: (row: T, key: string) => ReactNode;
  onRowPress?: (row: T) => void;
  rowTestID?: (row: T) => string;
  minWidth?: DimensionValue;
  empty?: string;
}) {
  return (
    <Card style={styles.table}>
      <ScrollView horizontal contentContainerStyle={styles.tableScroll}>
        <View style={[styles.tableInner, { minWidth }]}>
          <View style={[styles.tr, styles.thead]}>
            {columns.map((c) => (
              <Text key={c.key} style={[styles.th, { flex: c.flex ?? 1 }]}>
                {c.label}
              </Text>
            ))}
          </View>
          {rows.length === 0 && empty ? (
            <Text style={styles.empty}>{empty}</Text>
          ) : null}
          {rows.map((row) => {
            const cells = columns.map((c) => (
              <View key={c.key} style={[styles.td, { flex: c.flex ?? 1 }]}>
                {renderCell(row, c.key)}
              </View>
            ));
            return onRowPress ? (
              <Pressable
                key={rowKey(row)}
                accessibilityRole="button"
                onPress={() => onRowPress(row)}
                style={({ pressed }) => [styles.tr, pressed && styles.pressed]}
                testID={rowTestID?.(row)}
              >
                {cells}
              </Pressable>
            ) : (
              <View
                key={rowKey(row)}
                style={styles.tr}
                testID={rowTestID?.(row)}
              >
                {cells}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Card>
  );
}

/** Plain cell text. */
export function Cell({
  children,
  muted = false,
  strong = false,
}: {
  children: ReactNode;
  muted?: boolean;
  strong?: boolean;
}) {
  return (
    <Text
      style={[
        styles.cell,
        muted && styles.cellMuted,
        strong && styles.cellStrong,
      ]}
      numberOfLines={2}
    >
      {children}
    </Text>
  );
}

/** Monospace chip for codes and ids. */
export function Code({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  const { bg, fg } = tones[tone];
  return (
    <Text
      style={[styles.code, { backgroundColor: bg, color: fg }]}
      numberOfLines={1}
    >
      {children}
    </Text>
  );
}

/** Text and row styles shared by the admin screens (plain object: the lint rule is per file). */
export const adminText = {
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
  small: { color: colors.textMuted, fontSize: fontSize.xs },
  danger: {
    color: colors.danger,
    fontSize: fontSize.sm,
    fontWeight: "600" as const,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
} satisfies Record<string, TextStyle | ViewStyle>;

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
  stat: { flexBasis: 200, flexGrow: 1, gap: 2 },
  statHead: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  statIcon: {
    alignItems: "center",
    borderRadius: 11,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  statValue: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: "700",
    letterSpacing: -0.6,
    marginTop: spacing.xs,
  },
  statHint: { color: colors.textMuted, fontSize: 12.5 },
  panel: { gap: 14, minWidth: 0, padding: 18 },
  panelHead: {
    alignItems: "baseline",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  panelTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: "700" },
  info: {
    alignItems: "center",
    borderBottomColor: colors.rowDivider,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 40,
  },
  infoLabel: { color: colors.textMuted, fontSize: 14 },
  infoValue: { color: colors.text, fontSize: 14, fontWeight: "700" },
  tile: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md + 2,
    borderWidth: 1,
    flexBasis: 130,
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
  },
  tileLabel: { fontSize: 12.5, fontWeight: "600" },
  tileCount: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  table: { overflow: "hidden", padding: 0 },
  tableScroll: { flexGrow: 1 },
  tableInner: { flex: 1 },
  tr: {
    alignItems: "center",
    borderBottomColor: colors.rowDivider,
    borderBottomWidth: 1,
    flexDirection: "row",
    minHeight: 52,
    paddingHorizontal: spacing.sm,
  },
  thead: { backgroundColor: colors.tableHead, minHeight: 42 },
  th: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: "700",
    letterSpacing: 0.5,
    paddingHorizontal: spacing.sm,
    textTransform: "uppercase",
  },
  td: { paddingHorizontal: spacing.sm, paddingVertical: 10 },
  pressed: { backgroundColor: colors.surfaceSubtle },
  empty: { color: colors.textMuted, fontSize: 14, padding: spacing.lg },
  cell: { color: colors.text, fontSize: 14 },
  cellMuted: { color: colors.textMuted },
  cellStrong: { fontWeight: "600" },
  code: {
    alignSelf: "flex-start",
    borderRadius: 8,
    fontFamily: "monospace",
    fontSize: 12.5,
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
});
