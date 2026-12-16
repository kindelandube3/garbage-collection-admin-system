"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RoleNavBar } from "@/components/RoleNavBar";
import { EmptyState, ErrorBanner, PageHeader, StatusBadge } from "@/components/ui";

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  link_href: string | null;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      const data = (await res.json()) as {
        notifications?: NotificationRow[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load notifications");
      setItems(data.notifications || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load notifications"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function markRead(id?: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadData();
  }

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Communication"
          title="Notification"
          titleAccent="Centre"
          description="Operational alerts, missed collections, complaint escalations, maintenance reminders, and licence expiry notices."
          actions={
            <button
              type="button"
              disabled={items.every((i) => i.is_read)}
              onClick={() => void markRead()}
              className="eco-btn-secondary px-4 py-2 text-xs"
            >
              Mark All Read
            </button>
          }
        />

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        {isLoading ? (
          <div className="eco-card p-6 text-sm" style={{ color: "var(--color-text-muted)" }}>
            Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="You're all caught up"
            description="Operational alerts and reminders will appear here as events occur."
          />
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <article
                key={n.id}
                className="eco-card flex flex-wrap items-start justify-between gap-4 p-5"
                style={{
                  borderColor: n.is_read
                    ? "var(--color-border)"
                    : "var(--color-success-border)",
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={n.type.replace(/_/g, " ")}
                      tone={n.is_read ? "neutral" : "success"}
                      withDot={!n.is_read}
                    />
                    <span
                      className="font-mono-numeric text-xs"
                      style={{ color: "var(--color-text-subtle)" }}
                    >
                      {n.created_at.slice(0, 16).replace("T", " ")}
                    </span>
                  </div>
                  <h2 className="text-sm font-semibold">{n.title}</h2>
                  <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                    {n.message}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {n.link_href && (
                    <Link
                      href={n.link_href}
                      className="eco-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Open
                    </Link>
                  )}
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => void markRead(n.id)}
                      className="eco-btn-primary px-3 py-1.5 text-xs"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </RoleNavBar>
  );
}
