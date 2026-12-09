import type { Href } from "expo-router";

import type { IconName } from "../../components/ui/Icon";

export interface AdminNavItem {
  key: "overview" | "users" | "documents" | "settings" | "audit";
  href: Href;
  /** Path prefix that marks the item active. */
  match: string;
  icon: IconName;
}

/** The console's main areas, grouped as the sidebar shows them. */
export const ADMIN_NAV: {
  group: "monitor" | "manage" | "system";
  items: AdminNavItem[];
}[] = [
  {
    group: "monitor",
    items: [
      { key: "overview", href: "/admin", match: "/admin", icon: "chart" },
    ],
  },
  {
    group: "manage",
    items: [
      {
        key: "users",
        href: "/admin/users",
        match: "/admin/users",
        icon: "users",
      },
      {
        key: "documents",
        href: "/admin/documents",
        match: "/admin/documents",
        icon: "jobs",
      },
    ],
  },
  {
    group: "system",
    items: [
      {
        key: "settings",
        href: "/admin/settings",
        match: "/admin/settings",
        icon: "sliders",
      },
      {
        key: "audit",
        href: "/admin/audit",
        match: "/admin/audit",
        icon: "clipboard",
      },
    ],
  },
];

export function isActive(pathname: string, match: string): boolean {
  return match === "/admin"
    ? pathname === "/admin"
    : pathname.startsWith(match);
}

/** The group and item for the current path (for the breadcrumb). */
export function currentNav(pathname: string) {
  for (const { group, items } of ADMIN_NAV) {
    const item = items.find((i) => isActive(pathname, i.match));
    if (item) return { group, item };
  }
  return null;
}
