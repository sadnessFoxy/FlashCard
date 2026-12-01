import { usePathname, useRouter, type Href } from "expo-router";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { Avatar } from "../../components/ui/Avatar";
import { Icon, LogoMark, type IconName } from "../../components/ui/Icon";
import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { useAuthStore } from "../auth/useAuthStore";
import { ChangePasswordDialog } from "../profile/ChangePasswordDialog";

const NAV: { href: Href; match: string; key: string; icon: IconName }[] = [
  { href: "/admin", match: "/admin", key: "overview", icon: "home" },
  { href: "/admin/users", match: "/admin/users", key: "users", icon: "users" },
  {
    href: "/admin/documents",
    match: "/admin/documents",
    key: "documents",
    icon: "jobs",
  },
  {
    href: "/admin/settings",
    match: "/admin/settings",
    key: "settings",
    icon: "sliders",
  },
  {
    href: "/admin/audit",
    match: "/admin/audit",
    key: "audit",
    icon: "clipboard",
  },
];

/** Below this width the sidebar becomes a top bar. */
const SIDEBAR_MIN_WIDTH = 900;

/** Frame of every admin screen: sidebar, title row, loading and error states. */
export function AdminPage({
  title,
  subtitle,
  back,
  loading,
  error,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { label: string; onPress: () => void };
  loading?: boolean;
  error?: boolean;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const wide = useWindowDimensions().width >= SIDEBAR_MIN_WIDTH;
  const email = useAuthStore((s) => s.user?.email);

  return (
    <View style={[styles.shell, wide && styles.shellWide]}>
      <Sidebar wide={wide} />
      <ScrollView
        style={styles.main}
        contentContainerStyle={[styles.content, !wide && styles.contentNarrow]}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          <View style={styles.who}>
            <Avatar email={email} size={32} />
            <Text style={styles.whoText} numberOfLines={1}>
              {email}
            </Text>
          </View>
        </View>
        {back ? (
          <Pressable
            accessibilityRole="link"
            onPress={back.onPress}
            style={styles.back}
            testID="admin-back"
          >
            <Icon name="chevronLeft" size={16} color={colors.primary} />
            <Text style={styles.backText}>{back.label}</Text>
          </Pressable>
        ) : null}
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : error ? (
          <Text style={styles.error}>{t("admin.loadError")}</Text>
        ) : (
          children
        )}
      </ScrollView>
    </View>
  );
}

function Sidebar({ wide }: { wide: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const logout = useAuthStore((s) => s.logout);
  const [changingPassword, setChangingPassword] = useState(false);

  const active = (match: string) =>
    match === "/admin" ? pathname === "/admin" : pathname.startsWith(match);

  return (
    <View
      style={[styles.nav, wide ? styles.navWide : styles.navNarrow]}
      role="navigation"
    >
      <View style={[styles.brand, !wide && styles.brandNarrow]}>
        <LogoMark size={34} />
        <View>
          <Text style={styles.brandName}>FlashCard</Text>
          <Text style={styles.brandSub}>{t("admin.brand")}</Text>
        </View>
      </View>
      <View style={wide ? styles.links : styles.linksNarrow}>
        {NAV.map((item) => {
          const on = active(item.match);
          return (
            <NavButton
              key={item.key}
              icon={item.icon}
              label={t(`admin.nav.${item.key}`)}
              active={on}
              onPress={() => router.push(item.href)}
              testID={`admin-nav-${item.key}`}
            />
          );
        })}
      </View>
      {wide ? <View style={styles.spacer} /> : null}
      <View style={wide ? styles.links : styles.linksNarrow}>
        <NavButton
          icon="key"
          label={t("admin.nav.changePassword")}
          onPress={() => setChangingPassword(true)}
          testID="admin-change-password"
        />
        <NavButton
          icon="logout"
          label={t("auth.logout")}
          onPress={() => void logout()}
          testID="admin-logout"
        />
      </View>
      {wide ? (
        <View style={styles.privacy}>
          <Icon name="lock" size={16} color={colors.navText} />
          <Text style={styles.privacyText}>{t("admin.privacyNote")}</Text>
        </View>
      ) : null}
      <ChangePasswordDialog
        visible={changingPassword}
        onClose={() => setChangingPassword(false)}
      />
    </View>
  );
}

function NavButton({
  icon,
  label,
  active = false,
  onPress,
  testID,
}: {
  icon: IconName;
  label: string;
  active?: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.navItem, active && styles.navItemOn]}
      testID={testID}
    >
      <Icon
        name={icon}
        size={20}
        color={active ? colors.onPrimary : colors.navText}
      />
      <Text style={[styles.navText, active && styles.navTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: { backgroundColor: colors.background, flex: 1 },
  shellWide: { flexDirection: "row" },
  main: { flex: 1 },
  content: { gap: 20, paddingHorizontal: 32, paddingVertical: 28 },
  contentNarrow: { paddingHorizontal: spacing.lg, paddingVertical: 20 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    justifyContent: "space-between",
  },
  headerText: { flexShrink: 1, gap: 2 },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  subtitle: { color: colors.textMuted, fontSize: 14 },
  who: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    maxWidth: 320,
    paddingLeft: 4,
    paddingRight: 14,
    paddingVertical: 4,
  },
  whoText: { color: colors.text, flexShrink: 1, fontSize: fontSize.sm },
  back: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: -8,
    minHeight: 36,
  },
  backText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  error: { color: colors.danger, fontSize: fontSize.md },
  nav: { backgroundColor: colors.navBg, gap: spacing.xs },
  navWide: { paddingHorizontal: 14, paddingVertical: 22, width: 232 },
  navNarrow: { padding: spacing.md },
  brand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingBottom: 20,
    paddingHorizontal: 10,
  },
  brandNarrow: { paddingBottom: spacing.sm, paddingHorizontal: 0 },
  brandName: {
    color: colors.onPrimary,
    fontSize: fontSize.lg,
    fontWeight: "700",
  },
  brandSub: { color: colors.navMuted, fontSize: fontSize.xs },
  links: { gap: spacing.xs },
  linksNarrow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  spacer: { flex: 1, minHeight: 40 },
  navItem: {
    alignItems: "center",
    borderRadius: 12,
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  navItemOn: { backgroundColor: "rgba(255,255,255,0.14)" },
  navText: { color: colors.navText, fontSize: fontSize.md, fontWeight: "500" },
  navTextOn: { color: colors.onPrimary, fontWeight: "600" },
  privacy: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: radius.md,
    flexDirection: "row",
    gap: 10,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  privacyText: {
    color: "#C9DDE2",
    flex: 1,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
});
