export type UserRole = "admin" | "finance" | "operations";

export type NavLabelKey = "dashboard" | "finance" | "operations" | "admin";

export interface RoleNavItem {
  href: string;
  labelKey: NavLabelKey;
  allowedRoles: readonly UserRole[];
}

export const ROLE_NAV_ITEMS: readonly RoleNavItem[] = [
  {
    href: "/dashboard",
    labelKey: "dashboard",
    allowedRoles: ["admin", "finance", "operations"],
  },
  {
    href: "/finance",
    labelKey: "finance",
    allowedRoles: ["admin", "finance"],
  },
  {
    href: "/operations",
    labelKey: "operations",
    allowedRoles: ["admin", "operations"],
  },
  {
    href: "/admin",
    labelKey: "admin",
    allowedRoles: ["admin"],
  },
] as const;

export function getNavItemsForRole(role: UserRole): RoleNavItem[] {
  return ROLE_NAV_ITEMS.filter((item) => item.allowedRoles.includes(role));
}

export function canRoleAccessPath(role: UserRole, pathname: string): boolean {
  const matched = ROLE_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  if (!matched) {
    return true;
  }
  return matched.allowedRoles.includes(role);
}
