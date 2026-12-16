"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { STRINGS } from "@/lib/strings";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setErrorMessage(payload.error || STRINGS.auth.invalidCredentials);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMessage(STRINGS.auth.serverError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <section
        className="rounded-xl border p-8 shadow-sm"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: "var(--color-primary)" }}
        >
          {STRINGS.app.defaultName}
        </p>
        <h1 className="mt-2 text-2xl font-bold">{STRINGS.auth.loginTitle}</h1>
        <p
          className="mt-1 text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          {STRINGS.auth.loginSubtitle}
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              {STRINGS.auth.emailLabel}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={STRINGS.auth.emailPlaceholder}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: "var(--color-border)" }}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              {STRINGS.auth.passwordLabel}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={STRINGS.auth.passwordPlaceholder}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: "var(--color-border)" }}
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg p-3 text-sm"
              style={{
                backgroundColor: "var(--color-danger-bg)",
                color: "var(--color-danger-text)",
              }}
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-50"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            {isSubmitting
              ? STRINGS.auth.submittingButton
              : STRINGS.auth.submitButton}
          </button>
        </form>
      </section>
    </main>
  );
}
