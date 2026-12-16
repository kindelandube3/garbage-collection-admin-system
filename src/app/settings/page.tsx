"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import { RoleNavBar } from "@/components/RoleNavBar";
import { ErrorBanner, FormField, PageHeader } from "@/components/ui";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("ZMW");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const data = (await res.json()) as {
        company?: { name: string; currency: string };
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load settings");
      if (data.company) {
        setName(data.company.name);
        setCurrency(data.company.currency);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/company", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, currency }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save settings");
      setSavedMsg("Company settings updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Configuration"
          title="Company"
          titleAccent="Settings"
          description="Configure organisation details, regional currency, and platform defaults."
        />

        {error && <ErrorBanner message={error} onRetry={() => void loadSettings()} />}
        {savedMsg && (
          <div className="rounded-xl border px-4 py-3 text-sm" style={{ backgroundColor: "var(--color-success-bg)", borderColor: "var(--color-success-border)", color: "var(--color-success-text)" }}>
            {savedMsg}
          </div>
        )}

        <section className="eco-card p-6">
          {isLoading ? (
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              Loading configuration...
            </p>
          ) : (
            <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
              <FormField id="set-name" label="Organisation Name" required>
                <input
                  id="set-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="eco-input w-full px-3.5 py-2.5 text-sm"
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="set-currency"
                  label="Operating Currency (ISO Code)"
                  required
                  helperText="Default for Zambian operations: ZMW"
                >
                  <input
                    id="set-currency"
                    type="text"
                    maxLength={3}
                    required
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                    className="eco-input font-mono-numeric w-full px-3.5 py-2.5 text-sm"
                  />
                </FormField>

                <FormField
                  id="set-tz"
                  label="Regional Timezone"
                  helperText="Central Africa Time (Lusaka)"
                >
                  <input
                    id="set-tz"
                    type="text"
                    readOnly
                    value="Africa/Lusaka (CAT · UTC+2)"
                    className="eco-input w-full px-3.5 py-2.5 text-sm"
                  />
                </FormField>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="eco-btn-primary px-5 py-2.5 text-sm"
              >
                {isSaving ? "Saving..." : "Save Configuration"}
              </button>
            </form>
          )}
        </section>
      </main>
    </RoleNavBar>
  );
}
