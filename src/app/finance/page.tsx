import { RolePageShell } from "@/components/RolePageShell";
import { STRINGS } from "@/lib/strings";

export default function FinancePage() {
  return (
    <RolePageShell
      title={STRINGS.rolePages.finance.title}
      description={STRINGS.rolePages.finance.description}
      allowedRolesLabel={`${STRINGS.roles.admin} · ${STRINGS.roles.finance}`}
    />
  );
}
