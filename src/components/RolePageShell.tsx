import { RoleNavBar } from "@/components/RoleNavBar";

interface RolePageShellProps {
  title: string;
  description: string;
  allowedRolesLabel: string;
}

export function RolePageShell({
  title,
  description,
  allowedRolesLabel,
}: RolePageShellProps) {
  return (
    <div className="min-h-screen">
      <RoleNavBar />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <section
          className="rounded-xl border p-6 shadow-sm"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--color-success-bg)",
              color: "var(--color-success-text)",
            }}
          >
            {allowedRolesLabel}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">{title}</h1>
          <p
            className="mt-2 text-base"
            style={{ color: "var(--color-text-muted)" }}
          >
            {description}
          </p>
        </section>
      </main>
    </div>
  );
}
