import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme/tokens";

/** Round teal badge with the first letter of an email. */
export function Avatar({
  email,
  size = 56,
}: {
  email?: string | null;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.avatar,
        { borderRadius: size / 2, height: size, width: size },
      ]}
      aria-hidden
    >
      <Text style={[styles.text, { fontSize: Math.round(size * 0.4) }]}>
        {(email?.[0] ?? "?").toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    backgroundColor: colors.primary,
    justifyContent: "center",
  },
  text: { color: colors.onPrimary, fontWeight: "700" },
});
