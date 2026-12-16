import { RolePageShell } from "@/components/RolePageShell";
import { STRINGS } from "@/lib/strings";

export default function OperationsPage() {
  return (
    <RolePageShell
      title={STRINGS.rolePages.operations.title}
      description={STRINGS.rolePages.operations.description}
      allowedRolesLabel={`${STRINGS.roles.admin} · ${STRINGS.roles.operations}`}
    />
  );
}
