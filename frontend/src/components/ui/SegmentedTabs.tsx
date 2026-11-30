import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fontSize, radius, shadow } from "../../theme/tokens";

/** Pill-shaped tab switcher (space tabs, login/register). */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  testID,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}) {
  return (
    <View style={styles.track} accessibilityRole="tablist" testID={testID}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.tab, on && styles.tabOn]}
            testID={testID ? `${testID}-${o.value}` : undefined}
          >
            <Text style={[styles.text, on && styles.textOn]} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md + 1,
    flexDirection: "row",
    gap: 2,
    padding: 4,
  },
  tab: {
    alignItems: "center",
    borderRadius: radius.sm + 1,
    flex: 1,
    justifyContent: "center",
    minHeight: 40,
    paddingHorizontal: 6,
  },
  tabOn: { backgroundColor: colors.surface, ...shadow },
  text: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: "600" },
  textOn: { color: colors.primary },
});
