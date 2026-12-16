import Link from "next/link";
import { RoleNavBar } from "@/components/RoleNavBar";
import { STRINGS } from "@/lib/strings";

export default function UnauthorizedPage() {
  return (
    <RoleNavBar>
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <section className="eco-card eco-animate-enter p-8">
          <span
            className="inline-flex rounded-full border px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--color-danger-bg)",
              color: "var(--color-danger-text)",
              borderColor: "var(--color-danger-border)",
            }}
          >
            403 · Role Restriction
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            {STRINGS.auth.unauthorizedTitle}
          </h1>
          <p
            className="mt-2 text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--color-text-muted)" }}
          >
            {STRINGS.auth.unauthorizedBody}
          </p>
          <Link
            href="/dashboard"
            className="eco-btn-primary mt-6 inline-flex px-4 py-2.5 text-sm"
          >
            {STRINGS.auth.backToDashboard}
          </Link>
        </section>
      </main>
    </RoleNavBar>
  );
}
