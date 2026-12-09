import { Stack } from "expo-router";

import { colors } from "../../../src/theme/tokens";

export default function SpacesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        // Deeper screens slide in from the right; back slides them out.
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
