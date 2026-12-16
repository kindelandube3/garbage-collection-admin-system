import { RolePageShell } from "@/components/RolePageShell";
import { STRINGS } from "@/lib/strings";

export default function AdminPage() {
  return (
    <RolePageShell
      title={STRINGS.rolePages.admin.title}
      description={STRINGS.rolePages.admin.description}
      allowedRolesLabel={STRINGS.roles.admin}
    />
  );
}
