import { HealthStatusCard } from "@/components/HealthStatusCard";
import { STRINGS } from "@/lib/strings";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-12">
      <header className="space-y-3">
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: "var(--color-success-bg)",
            color: "var(--color-success-text)",
          }}
        >
          {STRINGS.app.phaseBadge}
        </span>
        <h1 className="text-3xl font-bold tracking-tight">
          {STRINGS.app.defaultName}
        </h1>
        <p className="text-base" style={{ color: "var(--color-text-muted)" }}>
          {STRINGS.app.subtitle}
        </p>
      </header>

      <HealthStatusCard />

      <section
        className="rounded-xl border p-6 shadow-sm"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <h2 className="text-lg font-semibold">{STRINGS.architecture.title}</h2>
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {STRINGS.architecture.items.map((item) => (
            <li
              key={item.name}
              className="rounded-lg border p-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <p className="font-medium">{item.name}</p>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
