"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RoleNavBar } from "@/components/RoleNavBar";
import {
  DataTable,
  type DataTableColumn,
  ErrorBanner,
  PageHeader,
  StatCard,
  StatusBadge,
} from "@/components/ui";

interface AreaRow {
  id: string;
  name: string;
  collection_day: string;
  customer_count: number;
}

export default function OperationsPage() {
  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOps = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/areas", { cache: "no-store" });
      const data = (await res.json()) as { areas?: AreaRow[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load operations");
      setAreas(data.areas || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load operations"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOps();
  }, [loadOps]);

  const totalCustomers = areas.reduce(
    (sum, a) => sum + (a.customer_count || 0),
    0
  );

  const columns: DataTableColumn<AreaRow>[] = [
    {
      key: "name",
      header: "Route / Area",
      render: (a) => <span className="font-semibold">{a.name}</span>,
    },
    {
      key: "day",
      header: "Pickup Day",
      render: (a) => <StatusBadge label={a.collection_day} tone="success" withDot />,
    },
    {
      key: "count",
      header: "Active Stops",
      align: "right",
      render: (a) => (
        <span className="font-mono-numeric font-semibold">
          {a.customer_count}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Quick Actions",
      align: "right",
      render: () => (
        <div className="flex justify-end gap-2">
          <Link href="/areas" className="eco-btn-secondary px-3 py-1 text-xs">
            Edit Route
          </Link>
          <Link href="/messages" className="eco-btn-primary px-3 py-1 text-xs">
            Send Area Notice
          </Link>
        </div>
      ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Admin & Operations"
          title="Operations"
          titleAccent="Hub"
          description="Monitor weekly collection routes, active customer stops per area, and dispatch collection or missed-pickup notices."
          actions={
            <>
              <Link href="/areas" className="eco-btn-secondary px-4 py-2 text-xs">
                Manage Areas
              </Link>
              <Link
                href="/customers"
                className="eco-btn-primary px-4 py-2 text-xs"
              >
                Customer Directory
              </Link>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Active Routes"
            value={String(areas.length)}
            badgeLabel="Scheduled weekly"
            badgeTone="success"
          />
          <StatCard
            label="Total Active Stops"
            value={String(totalCustomers)}
            badgeLabel="Households & businesses"
            badgeTone="info"
          />
          <StatCard
            label="Field Notices"
            value="WhatsApp"
            badgeLabel="Coming & missed pickup"
            badgeTone="neutral"
          />
        </div>

        {error && <ErrorBanner message={error} onRetry={() => void loadOps()} />}

        <DataTable
          columns={columns}
          rows={areas}
          rowKey={(a) => a.id}
          isLoading={isLoading}
          emptyTitle="No collection routes configured"
          emptyDescription="Add service areas to organize weekly collection schedules."
        />
      </main>
    </RoleNavBar>
  );
}
