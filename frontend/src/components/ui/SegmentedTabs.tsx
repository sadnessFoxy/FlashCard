import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fontSize, radius, shadow } from "../../theme/tokens";
import { Icon, type IconName } from "./Icon";

/**
 * Pill-shaped tab switcher (space tabs, login/register). With icons, each tab stacks
 * the icon over a short label so four tabs fit a phone without truncating.
 */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  testID,
}: {
  options: { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}) {
  const stacked = options.some((o) => o.icon);
  return (
    <View style={styles.track} accessibilityRole="tablist" testID={testID}>
      {options.map((o) => {
        const on = o.value === value;
        const color = on ? colors.primary : colors.textMuted;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[
              styles.tab,
              stacked && styles.tabStacked,
              on && styles.tabOn,
            ]}
            testID={testID ? `${testID}-${o.value}` : undefined}
          >
            {o.icon ? (
              <Icon
                name={o.icon}
                size={18}
                color={color}
                weight={on ? "fill" : "regular"}
              />
            ) : null}
            <Text
              style={[styles.text, stacked && styles.textSmall, { color }]}
              numberOfLines={1}
            >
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
    paddingHorizontal: 4,
  },
  tabStacked: { gap: 2, minHeight: 52, paddingVertical: 6 },
  tabOn: { backgroundColor: colors.surface, ...shadow },
  text: { fontSize: fontSize.sm, fontWeight: "600" },
  textSmall: { fontSize: fontSize.xs },
});
