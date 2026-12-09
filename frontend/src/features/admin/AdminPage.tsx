import { usePathname, useRouter } from "expo-router";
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

import { FadeIn } from "../../components/motion/FadeIn";
import { Avatar } from "../../components/ui/Avatar";
import { Icon, LogoMark, type IconName } from "../../components/ui/Icon";
import { colors, fontSize, radius, spacing } from "../../theme/tokens";
import { useAuthStore } from "../auth/useAuthStore";
import { ChangePasswordDialog } from "../profile/ChangePasswordDialog";
import { ADMIN_NAV, currentNav, isActive } from "./adminNav";

/** Below this width the sidebar becomes a top bar. */
const SIDEBAR_MIN_WIDTH = 900;

/** Frame of every admin screen: grouped sidebar, breadcrumb and title, loading and error states. */
export function AdminPage({
  title,
  subtitle,
  back,
  loading,
  error,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { label: string; onPress: () => void };
  loading?: boolean;
  error?: boolean;
  /** Buttons on the right of the title row. */
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const wide = useWindowDimensions().width >= SIDEBAR_MIN_WIDTH;
  const where = currentNav(usePathname());

  return (
    <View style={[styles.shell, wide && styles.shellWide]}>
      {wide ? <Sidebar /> : <TopBar />}
      <ScrollView
        style={styles.main}
        contentContainerStyle={[styles.content, !wide && styles.contentNarrow]}
      >
        <View style={styles.inner}>
          {where ? (
            <Text style={styles.crumb}>
              {t(`admin.nav.groups.${where.group}`)}
              {where.item.key !== "overview" ? (
                <Text style={styles.crumbHere}>
                  {"  /  "}
                  {t(`admin.nav.${where.item.key}`)}
                </Text>
              ) : null}
            </Text>
          ) : null}
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              {subtitle ? (
                <Text style={styles.subtitle}>{subtitle}</Text>
              ) : null}
            </View>
            {actions}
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
            <ActivityIndicator color={colors.primary} style={styles.loading} />
          ) : error ? (
            <Text style={styles.error}>{t("admin.loadError")}</Text>
          ) : (
            <FadeIn style={styles.body}>{children}</FadeIn>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

/** Wide screens: light sidebar with the areas in groups and the account at the bottom. */
function Sidebar() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.side} role="navigation">
      <Brand />
      <View style={styles.groups}>
        {ADMIN_NAV.map(({ group, items }) => (
          <View key={group} style={styles.group}>
            <Text style={styles.groupLabel}>
              {t(`admin.nav.groups.${group}`)}
            </Text>
            {items.map((item) => (
              <NavItem
                key={item.key}
                icon={item.icon}
                label={t(`admin.nav.${item.key}`)}
                active={isActive(pathname, item.match)}
                onPress={() => router.push(item.href)}
                testID={`admin-nav-${item.key}`}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.spacer} />
      <View style={styles.privacy}>
        <Icon name="lock" size={16} color={colors.textMuted} />
        <Text style={styles.privacyText}>{t("admin.privacyNote")}</Text>
      </View>
      <Account />
    </View>
  );
}

/** Narrow screens: brand, the areas as a scrolling row, then the account actions. */
function TopBar() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <View style={styles.top} role="navigation">
      <Brand />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.topLinks}>
          {ADMIN_NAV.flatMap(({ items }) => items).map((item) => (
            <NavItem
              key={item.key}
              icon={item.icon}
              label={t(`admin.nav.${item.key}`)}
              active={isActive(pathname, item.match)}
              onPress={() => router.push(item.href)}
              testID={`admin-nav-${item.key}`}
              compact
            />
          ))}
        </View>
      </ScrollView>
      <Account compact />
    </View>
  );
}

function Brand() {
  const { t } = useTranslation();
  return (
    <View style={styles.brand}>
      <LogoMark size={32} />
      <View>
        <Text style={styles.brandName}>FlashCard</Text>
        <Text style={styles.brandSub}>{t("admin.brand")}</Text>
      </View>
    </View>
  );
}

/** Who is signed in, with password change and sign-out. */
function Account({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const email = useAuthStore((s) => s.user?.email);
  const logout = useAuthStore((s) => s.logout);
  const [changingPassword, setChangingPassword] = useState(false);
  return (
    <View style={[styles.account, compact && styles.accountCompact]}>
      {compact ? null : (
        <View style={styles.who}>
          <Avatar email={email} size={34} />
          <View style={styles.whoText}>
            <Text style={styles.whoEmail} numberOfLines={1}>
              {email}
            </Text>
            <Text style={styles.whoRole}>{t("admin.role")}</Text>
          </View>
        </View>
      )}
      <View style={styles.accountActions}>
        <NavItem
          icon="key"
          label={t("admin.nav.changePassword")}
          onPress={() => setChangingPassword(true)}
          testID="admin-change-password"
          compact={compact}
        />
        <NavItem
          icon="logout"
          label={t("auth.logout")}
          onPress={() => void logout()}
          testID="admin-logout"
          compact={compact}
        />
      </View>
      <ChangePasswordDialog
        visible={changingPassword}
        onClose={() => setChangingPassword(false)}
      />
    </View>
  );
}

function NavItem({
  icon,
  label,
  active = false,
  compact = false,
  onPress,
  testID,
}: {
  icon: IconName;
  label: string;
  active?: boolean;
  compact?: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const color = active ? colors.primary : colors.textMuted;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ hovered, pressed }) => [
        styles.item,
        compact && styles.itemCompact,
        (hovered || pressed) && styles.itemHover,
        active && styles.itemOn,
      ]}
      testID={testID}
    >
      <Icon
        name={icon}
        size={20}
        color={color}
        weight={active ? "fill" : "regular"}
      />
      <Text
        style={[styles.itemText, active && styles.itemTextOn]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: { backgroundColor: colors.background, flex: 1 },
  shellWide: { flexDirection: "row" },
  main: { flex: 1 },
  content: { paddingHorizontal: 40, paddingVertical: 32 },
  contentNarrow: { paddingHorizontal: spacing.lg, paddingVertical: 20 },
  inner: { alignSelf: "center", gap: 20, maxWidth: 1160, width: "100%" },
  body: { gap: 20 },
  loading: { marginTop: spacing.xl },
  crumb: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: "600",
    letterSpacing: 0.6,
    marginBottom: -12,
    textTransform: "uppercase",
  },
  crumbHere: { color: colors.primary },
  header: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    justifyContent: "space-between",
  },
  headerText: { flexShrink: 1, gap: 4 },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  subtitle: { color: colors.textMuted, fontSize: fontSize.md },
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
  side: {
    backgroundColor: colors.surface,
    borderRightColor: colors.border,
    borderRightWidth: 1,
    gap: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: 22,
    width: 248,
  },
  top: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  topLinks: { flexDirection: "row", gap: spacing.xs },
  brand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 8,
  },
  brandName: {
    color: colors.text,
    fontSize: fontSize.md + 1,
    fontWeight: "700",
  },
  brandSub: { color: colors.textMuted, fontSize: fontSize.xs },
  groups: { gap: spacing.lg, marginTop: spacing.md },
  group: { gap: 2 },
  groupLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
    paddingHorizontal: 12,
    textTransform: "uppercase",
  },
  spacer: { flex: 1, minHeight: spacing.xl },
  item: {
    alignItems: "center",
    borderRadius: radius.sm + 2,
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 42,
    paddingHorizontal: 12,
  },
  itemCompact: { gap: spacing.sm, minHeight: 38, paddingHorizontal: 10 },
  itemHover: { backgroundColor: colors.surfaceSubtle },
  itemOn: { backgroundColor: colors.primarySoft },
  itemText: {
    color: colors.textLabel,
    fontSize: fontSize.md - 1,
    fontWeight: "500",
  },
  itemTextOn: { color: colors.primary, fontWeight: "600" },
  privacy: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: 10,
    padding: spacing.md,
  },
  privacyText: {
    color: colors.textMuted,
    flex: 1,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  account: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  accountCompact: { borderTopWidth: 0, paddingTop: 0 },
  accountActions: { flexDirection: "row", flexWrap: "wrap", gap: 2 },
  who: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 8,
  },
  whoText: { flex: 1, minWidth: 0 },
  whoEmail: { color: colors.text, fontSize: fontSize.sm, fontWeight: "600" },
  whoRole: { color: colors.textMuted, fontSize: fontSize.xs },
});
