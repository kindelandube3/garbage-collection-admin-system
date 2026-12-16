"use client";

import { useCallback, useEffect, useState } from "react";
import { STRINGS } from "@/lib/strings";
import type { HealthStatus } from "@/services/healthService";

export function HealthStatusCard() {
  const [data, setData] = useState<HealthStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload: HealthStatus = await response.json();
      setData(payload);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown network error";
      setErrorMessage(message);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return (
    <section className="eco-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">{STRINGS.healthCard.title}</h2>
          <p
            className="mt-1 text-xs sm:text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            {STRINGS.healthCard.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void checkHealth()}
          disabled={isLoading}
          className="eco-btn-secondary px-3.5 py-1.5 text-xs"
        >
          {STRINGS.healthCard.refreshButton}
        </button>
      </div>

      <div className="mt-4">
        {isLoading && (
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            {STRINGS.healthCard.loading}
          </p>
        )}

        {!isLoading && errorMessage && (
          <div
            role="alert"
            className="rounded-xl border p-3 text-xs sm:text-sm"
            style={{
              backgroundColor: "var(--color-danger-bg)",
              color: "var(--color-danger-text)",
              borderColor: "var(--color-danger-border)",
            }}
          >
            {STRINGS.healthCard.errorPrefix} {errorMessage}
          </div>
        )}

        {!isLoading && data && (
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--color-success-bg)",
                borderColor: "var(--color-success-border)",
              }}
            >
              <dt
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-success-text)" }}
              >
                {STRINGS.healthCard.statusLabel}
              </dt>
              <dd
                className="font-mono-numeric mt-1 text-base font-semibold uppercase"
                style={{ color: "var(--color-success-text)" }}
              >
                {data.status}
              </dd>
            </div>

            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border)",
              }}
            >
              <dt
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-text-muted)" }}
              >
                {STRINGS.healthCard.environmentLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold capitalize">
                {data.environment}
              </dd>
            </div>

            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border)",
              }}
            >
              <dt
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-text-muted)" }}
              >
                {STRINGS.healthCard.timestampLabel}
              </dt>
              <dd className="font-mono-numeric mt-1 truncate text-xs font-medium">
                {data.timestamp}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
