import { RolePageShell } from "@/components/RolePageShell";
import { STRINGS } from "@/lib/strings";

export default function DashboardPage() {
  return (
    <RolePageShell
      title={STRINGS.rolePages.dashboard.title}
      description={STRINGS.rolePages.dashboard.description}
      allowedRolesLabel={`${STRINGS.roles.admin} · ${STRINGS.roles.finance} · ${STRINGS.roles.operations}`}
    />
  );
}
