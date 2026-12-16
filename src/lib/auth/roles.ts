export type UserRole = "admin" | "finance" | "operations";

export type NavLabelKey =
  | "dashboard"
  | "areas"
  | "customers"
  | "plans"
  | "bills"
  | "finance"
  | "operations"
  | "messages"
  | "admin";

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
    href: "/customers",
    labelKey: "customers",
    allowedRoles: ["admin", "finance", "operations"],
  },
  {
    href: "/areas",
    labelKey: "areas",
    allowedRoles: ["admin", "operations"],
  },
  {
    href: "/plans",
    labelKey: "plans",
    allowedRoles: ["admin", "finance"],
  },
  {
    href: "/bills",
    labelKey: "bills",
    allowedRoles: ["admin", "finance"],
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
    href: "/messages",
    labelKey: "messages",
    allowedRoles: ["admin", "finance", "operations"],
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
