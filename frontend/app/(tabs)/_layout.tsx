import { Redirect, Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { SplashScreen } from "../../src/components/feedback/SplashScreen";
import { Icon, type IconName } from "../../src/components/ui/Icon";
import { homeFor } from "../../src/features/auth/home";
import { useAuthStore } from "../../src/features/auth/useAuthStore";
import { colors } from "../../src/theme/tokens";

/** Tab icon inside a soft pill when active, as in the design. */
function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  return (
    <View style={[styles.pill, focused && styles.pillOn]}>
      <Icon
        name={name}
        size={22}
        color={focused ? colors.primary : colors.textMuted}
        weight={focused ? "fill" : "regular"}
      />
    </View>
  );
}

// Main navigation per docs/SCREENS.md: Spaces, Profile.
export default function TabsLayout() {
  const { t } = useTranslation();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  if (status === "unknown") return <SplashScreen />;
  if (status !== "signedIn") return <Redirect href="/" />;
  // Admins only get the console and unverified accounts the code screen; the API refuses
  // study calls for both too.
  const home = homeFor(user);
  if (home !== "/spaces") return <Redirect href={home} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: "fade",
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="spaces"
        options={{
          title: t("tabs.spaces"),
          tabBarIcon: ({ focused }) => (
            <TabIcon name="folder" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarIcon: ({ focused }) => (
            <TabIcon name="user" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    elevation: 0,
    height: 72,
    paddingBottom: 10,
    paddingTop: 8,
  },
  label: { fontSize: 12, fontWeight: "600" },
  pill: {
    alignItems: "center",
    borderRadius: 15,
    height: 30,
    justifyContent: "center",
    width: 56,
  },
  pillOn: { backgroundColor: colors.primarySoft },
});
