"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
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
import { formatCurrency } from "@/lib/format";

interface StatementPayload {
  customer: {
    id: string;
    full_name: string;
    whatsapp_number: string;
    address: string;
    area_name: string;
    plan_name: string;
    plan_monthly_rate: number;
    is_active: boolean;
  };
  bills: Array<{
    id: string;
    billing_month: string;
    amount_due: number;
    amount_paid: number;
    balance: number;
    due_date: string;
    status: "unpaid" | "part_paid" | "paid";
  }>;
  payments: Array<{
    id: string;
    billing_month: string;
    amount: number;
    method: string;
    reference: string | null;
    paid_at: string;
  }>;
  totals: {
    totalBilled: number;
    totalPaid: number;
    currentBalance: number;
  };
}

export default function CustomerStatementPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<StatementPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatement = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/customers/${params.id}/statement`, {
        cache: "no-store",
      });
      const json = (await res.json()) as StatementPayload & { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to load statement");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load statement");
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void loadStatement();
  }, [loadStatement]);

  const billCols: DataTableColumn<StatementPayload["bills"][number]>[] = [
    {
      key: "month",
      header: "Billing Month",
      render: (b) => <span className="font-mono-numeric font-semibold">{b.billing_month}</span>,
    },
    {
      key: "due",
      header: "Due Date",
      render: (b) => <span className="font-mono-numeric text-xs">{b.due_date}</span>,
    },
    {
      key: "billed",
      header: "Billed",
      align: "right",
      render: (b) => <span className="font-mono-numeric">{formatCurrency(b.amount_due)}</span>,
    },
    {
      key: "paid",
      header: "Paid",
      align: "right",
      render: (b) => <span className="font-mono-numeric">{formatCurrency(b.amount_paid)}</span>,
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (b) => (
        <span className="font-mono-numeric font-semibold">
          {formatCurrency(b.balance)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (b) => (
        <StatusBadge
          label={b.status.replace("_", " ")}
          tone={
            b.status === "paid"
              ? "success"
              : b.status === "part_paid"
                ? "warning"
                : "danger"
          }
          withDot
        />
      ),
    },
  ];

  const paymentCols: DataTableColumn<StatementPayload["payments"][number]>[] = [
    {
      key: "date",
      header: "Date",
      render: (p) => (
        <span className="font-mono-numeric text-xs">
          {p.paid_at.slice(0, 10)}
        </span>
      ),
    },
    {
      key: "month",
      header: "For Month",
      render: (p) => <span className="font-mono-numeric text-xs">{p.billing_month}</span>,
    },
    {
      key: "method",
      header: "Method",
      render: (p) => (
        <StatusBadge label={p.method.replace("_", " ")} tone="info" />
      ),
    },
    {
      key: "ref",
      header: "Reference",
      render: (p) => (
        <span className="font-mono-numeric text-xs" style={{ color: "var(--color-text-muted)" }}>
          {p.reference || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount Paid",
      align: "right",
      render: (p) => (
        <span
          className="font-mono-numeric font-semibold"
          style={{ color: "var(--color-primary-soft)" }}
        >
          {formatCurrency(p.amount)}
        </span>
      ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Phase 1 · Task B7 · Printable Statement"
          title={data?.customer.full_name || "Customer"}
          titleAccent="Statement"
          description={
            data
              ? `${data.customer.address} · ${data.customer.area_name} · ${data.customer.plan_name} (${data.customer.whatsapp_number})`
              : "Loading customer account statement..."
          }
          actions={
            <>
              <Link
                href="/customers"
                className="eco-btn-secondary px-4 py-2 text-xs print:hidden"
              >
                ← Back to Customers
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="eco-btn-primary px-4 py-2 text-xs print:hidden"
              >
                Print Statement
              </button>
            </>
          }
        />

        {error && (
          <ErrorBanner message={error} onRetry={() => void loadStatement()} />
        )}

        {data && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                label="Total Billed"
                value={formatCurrency(data.totals.totalBilled)}
                badgeLabel={`${data.bills.length} bill(s)`}
                badgeTone="info"
              />
              <StatCard
                label="Total Paid"
                value={formatCurrency(data.totals.totalPaid)}
                badgeLabel={`${data.payments.length} payment(s)`}
                badgeTone="success"
              />
              <StatCard
                label="Current Balance"
                value={formatCurrency(data.totals.currentBalance)}
                badgeLabel={
                  data.totals.currentBalance === 0 ? "Settled" : "Outstanding"
                }
                badgeTone={
                  data.totals.currentBalance === 0 ? "success" : "warning"
                }
              />
            </div>

            <section className="space-y-3">
              <h2 className="text-lg font-bold">Bills History</h2>
              <DataTable
                columns={billCols}
                rows={data.bills}
                rowKey={(b) => b.id}
                isLoading={isLoading}
                emptyTitle="No bills issued yet"
                emptyDescription="Run monthly billing to issue the first bill for this customer."
              />
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold">Recorded Payments</h2>
              <DataTable
                columns={paymentCols}
                rows={data.payments}
                rowKey={(p) => p.id}
                isLoading={isLoading}
                emptyTitle="No payments recorded yet"
                emptyDescription="Payments recorded against this customer's bills will appear here."
              />
            </section>
          </>
        )}
      </main>
    </RoleNavBar>
  );
}
