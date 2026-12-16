import Link from "next/link";
import { RoleNavBar } from "@/components/RoleNavBar";
import { STRINGS } from "@/lib/strings";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen">
      <RoleNavBar />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <section
          className="rounded-xl border p-8 shadow-sm"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <h1
            className="text-2xl font-bold"
            style={{ color: "var(--color-danger-text)" }}
          >
            {STRINGS.auth.unauthorizedTitle}
          </h1>
          <p
            className="mt-2 text-base"
            style={{ color: "var(--color-text-muted)" }}
          >
            {STRINGS.auth.unauthorizedBody}
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-lg px-4 py-2 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            {STRINGS.auth.backToDashboard}
          </Link>
        </section>
      </main>
    </div>
  );
}
