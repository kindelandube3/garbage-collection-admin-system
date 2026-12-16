"use client";

import { useCallback, useEffect, useState } from "react";
import { RoleNavBar } from "@/components/RoleNavBar";
import { ErrorBanner, PageHeader, StatCard } from "@/components/ui";
import { formatCurrency } from "@/lib/format";

interface AnalyticsData {
  enterpriseReady: boolean;
  kpis: {
    activeCustomers: number;
    amountBilledThisMonth: number;
    amountCollectedThisMonth: number;
    collectionRate: number;
  };
  fleetStats: { total: number; available: number; underMaintenance: number };
  driverStats: { total: number; available: number; licenceExpiring: number };
  opsStats: {
    totalAssignments: number;
    completed: number;
    missed: number;
    completionRate: number;
    wasteCollectedKg: number;
    wasteDisposedKg: number;
    openComplaints: number;
    pendingRequests: number;
  };
  wasteByCategory: Array<{ name: string; kg: number }>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics", { cache: "no-store" });
      const json = (await res.json()) as AnalyticsData & { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to load analytics");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Insights"
          title="Analytics &"
          titleAccent="Reports"
          description="Operational performance, fleet utilisation, waste reconciliation, complaint resolution, and monthly billing efficiency."
          actions={
            <>
              <a
                href="/api/finance/export"
                className="eco-btn-secondary px-4 py-2 text-xs print:hidden"
              >
                Export Financial CSV
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="eco-btn-primary px-4 py-2 text-xs print:hidden"
              >
                Print Executive Report
              </button>
            </>
          }
        />

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active Customers"
            value={isLoading ? "—" : String(data?.kpis.activeCustomers ?? 0)}
            badgeTone="info"
          />
          <StatCard
            label="Collection Rate (Billing)"
            value={isLoading ? "—" : `${data?.kpis.collectionRate ?? 0}%`}
            badgeLabel={formatCurrency(data?.kpis.amountCollectedThisMonth ?? 0)}
            badgeTone="success"
          />
          <StatCard
            label="Route Completion Rate"
            value={isLoading ? "—" : `${data?.opsStats.completionRate ?? 0}%`}
            badgeLabel={`${data?.opsStats.missed ?? 0} missed`}
            badgeTone="success"
          />
          <StatCard
            label="Fleet Available"
            value={
              isLoading
                ? "—"
                : `${data?.fleetStats.available ?? 0} / ${data?.fleetStats.total ?? 0}`
            }
            badgeLabel={`${data?.fleetStats.underMaintenance ?? 0} in service`}
            badgeTone="warning"
          />
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="eco-card p-6">
            <h2 className="text-base font-bold">
              Collection-to-Disposal Reconciliation
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-xl border p-4" style={{ backgroundColor: "var(--color-bg)", borderColor: "var(--color-border)" }}>
                <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                  Waste Collected
                </p>
                <p className="font-mono-numeric mt-1 text-xl font-bold">
                  {(data?.opsStats.wasteCollectedKg ?? 0).toLocaleString()} kg
                </p>
              </div>
              <div className="rounded-xl border p-4" style={{ backgroundColor: "var(--color-bg)", borderColor: "var(--color-border)" }}>
                <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                  Waste Disposed
                </p>
                <p className="font-mono-numeric mt-1 text-xl font-bold" style={{ color: "var(--color-primary-soft)" }}>
                  {(data?.opsStats.wasteDisposedKg ?? 0).toLocaleString()} kg
                </p>
              </div>
            </div>
          </div>

          <div className="eco-card p-6">
            <h2 className="text-base font-bold">Service Health Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b pb-2" style={{ borderColor: "var(--color-border)" }}>
                <dt style={{ color: "var(--color-text-muted)" }}>Open Customer Complaints</dt>
                <dd className="font-mono-numeric font-semibold">{data?.opsStats.openComplaints ?? 0}</dd>
              </div>
              <div className="flex justify-between border-b pb-2" style={{ borderColor: "var(--color-border)" }}>
                <dt style={{ color: "var(--color-text-muted)" }}>Pending Pickup Requests</dt>
                <dd className="font-mono-numeric font-semibold">{data?.opsStats.pendingRequests ?? 0}</dd>
              </div>
              <div className="flex justify-between">
                <dt style={{ color: "var(--color-text-muted)" }}>Driver Licence Expiry Alerts</dt>
                <dd className="font-mono-numeric font-semibold">{data?.driverStats.licenceExpiring ?? 0}</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </RoleNavBar>
  );
}
