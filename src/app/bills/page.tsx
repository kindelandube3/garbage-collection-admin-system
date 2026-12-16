"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { RoleNavBar } from "@/components/RoleNavBar";
import {
  DataTable,
  type DataTableColumn,
  ErrorBanner,
  FormField,
  Modal,
  PageHeader,
  Pagination,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { formatCurrency } from "@/lib/format";

interface BillRow {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_whatsapp: string;
  area_name: string;
  billing_month: string;
  amount_due: number;
  amount_paid: number;
  balance: number;
  due_date: string;
  status: "unpaid" | "part_paid" | "paid";
  is_overdue: boolean;
}

interface AreaOption {
  id: string;
  name: string;
}

export default function BillsPage() {
  const defaultMonth = new Date().toISOString().slice(0, 7);
  const defaultDueDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [bills, setBills] = useState<BillRow[]>([]);
  const [dueSoonBills, setDueSoonBills] = useState<BillRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [billingMonth, setBillingMonth] = useState(defaultMonth);
  const [statusFilter, setStatusFilter] = useState("all");
  const [areaId, setAreaId] = useState("all");
  const [areas, setAreas] = useState<AreaOption[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // Bill Run modal (B5)
  const [runOpen, setRunOpen] = useState(false);
  const [runMonth, setRunMonth] = useState(defaultMonth);
  const [runDueDate, setRunDueDate] = useState(defaultDueDate);
  const [runError, setRunError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  // Payment modal (B6)
  const [payBill, setPayBill] = useState<BillRow | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("mobile_money");
  const [payReference, setPayReference] = useState("");
  const [payError, setPayError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  const [isNotifying, setIsNotifying] = useState(false);

  const loadBills = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        billingMonth: billingMonth || "all",
        status: statusFilter,
        areaId,
      });

      const [billsRes, dueRes, areasRes] = await Promise.all([
        fetch(`/api/bills?${params.toString()}`, { cache: "no-store" }),
        fetch("/api/bills/due-soon", { cache: "no-store" }),
        fetch("/api/areas", { cache: "no-store" }),
      ]);

      const bData = (await billsRes.json()) as {
        items?: BillRow[];
        total?: number;
        error?: string;
      };
      if (!billsRes.ok) throw new Error(bData.error || "Failed to load bills");
      setBills(bData.items || []);
      setTotal(bData.total || 0);

      if (dueRes.ok) {
        const dData = (await dueRes.json()) as { bills?: BillRow[] };
        setDueSoonBills(dData.bills || []);
      }
      if (areasRes.ok) {
        const aData = (await areasRes.json()) as { areas?: AreaOption[] };
        setAreas(aData.areas || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bills");
    } finally {
      setIsLoading(false);
    }
  }, [page, billingMonth, statusFilter, areaId]);

  useEffect(() => {
    void loadBills();
  }, [loadBills]);

  async function handleRunBills(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRunError(null);
    setIsRunning(true);
    try {
      const res = await fetch("/api/bills/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billingMonth: runMonth, dueDate: runDueDate }),
      });
      const data = (await res.json()) as {
        createdCount?: number;
        skippedAlreadyBilled?: number;
        totalAmountBilled?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Monthly bill run failed");
      setRunOpen(false);
      setBillingMonth(runMonth);
      setBanner(
        `Bill run for ${runMonth}: created ${data.createdCount || 0} bill(s) (${formatCurrency(data.totalAmountBilled || 0)}), skipped ${data.skippedAlreadyBilled || 0} already billed.`
      );
      await loadBills();
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Bill run failed");
    } finally {
      setIsRunning(false);
    }
  }

  async function handleRecordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payBill) return;
    setPayError(null);
    setIsPaying(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billId: payBill.id,
          amount: Number(payAmount),
          method: payMethod,
          reference: payReference,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Payment failed");
      setPayBill(null);
      setBanner(
        `Recorded ${payMethod.replace("_", " ")} payment of ${formatCurrency(Number(payAmount))} for ${payBill.customer_name}.`
      );
      await loadBills();
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setIsPaying(false);
    }
  }

  async function handleNotifyBillsReady() {
    setIsNotifying(true);
    setError(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateName: "bills_ready",
          audience: "unpaid",
          billingMonth: billingMonth || defaultMonth,
          processImmediately: true,
        }),
      });
      const data = (await res.json()) as {
        queuedCount?: number;
        deliveredCount?: number;
        skippedOptOut?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to send notices");
      setBanner(
        `Bills Ready notices: queued ${data.queuedCount || 0}, delivered ${data.deliveredCount || 0}, skipped ${data.skippedOptOut || 0} opted-out customer(s).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send notices");
    } finally {
      setIsNotifying(false);
    }
  }

  async function handleSendDueSoonReminders() {
    setIsNotifying(true);
    setError(null);
    try {
      const res = await fetch("/api/messages/reminders/due-soon", {
        method: "POST",
      });
      const data = (await res.json()) as {
        queuedCount?: number;
        deliveredCount?: number;
        skippedOptOut?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to send reminders");
      setBanner(
        `5-Day Due Reminders: queued ${data.queuedCount || 0}, delivered ${data.deliveredCount || 0}, skipped ${data.skippedOptOut || 0} opted-out.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reminders");
    } finally {
      setIsNotifying(false);
    }
  }

  const columns: DataTableColumn<BillRow>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (row) => (
        <div>
          <Link
            href={`/customers/${row.customer_id}/statement`}
            className="eco-link-underline font-semibold"
          >
            {row.customer_name}
          </Link>
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            {row.area_name}
          </p>
        </div>
      ),
    },
    {
      key: "month",
      header: "Month",
      render: (row) => (
        <span className="font-mono-numeric text-xs">{row.billing_month}</span>
      ),
    },
    {
      key: "due_date",
      header: "Due Date",
      render: (row) => (
        <span className="font-mono-numeric text-xs">{row.due_date}</span>
      ),
    },
    {
      key: "due",
      header: "Billed",
      align: "right",
      render: (row) => (
        <span className="font-mono-numeric">{formatCurrency(row.amount_due)}</span>
      ),
    },
    {
      key: "paid",
      header: "Paid",
      align: "right",
      render: (row) => (
        <span className="font-mono-numeric">{formatCurrency(row.amount_paid)}</span>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (row) => (
        <span className="font-mono-numeric font-semibold">
          {formatCurrency(row.balance)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <StatusBadge
          label={
            row.is_overdue
              ? "Overdue"
              : row.status === "part_paid"
                ? "Part Paid"
                : row.status === "paid"
                  ? "Paid"
                  : "Unpaid"
          }
          tone={
            row.status === "paid"
              ? "success"
              : row.is_overdue
                ? "danger"
                : row.status === "part_paid"
                  ? "warning"
                  : "info"
          }
          withDot
        />
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (row) =>
        row.status !== "paid" ? (
          <button
            type="button"
            onClick={() => {
              setPayBill(row);
              setPayAmount(String(row.balance));
              setPayMethod("mobile_money");
              setPayReference("");
              setPayError(null);
            }}
            className="eco-btn-primary px-3 py-1.5 text-xs"
          >
            Record Payment
          </button>
        ) : (
          <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Settled
          </span>
        ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Phase 1 · Tasks B5, B6, B9 & W5"
          title="Monthly Bills &"
          titleAccent="Payments"
          description="Generate monthly bills for all active customers, record cash, mobile money, or bank payments, and notify customers."
          actions={
            <>
              <button
                type="button"
                disabled={isNotifying}
                onClick={() => void handleNotifyBillsReady()}
                className="eco-btn-secondary px-3.5 py-2 text-xs"
              >
                {isNotifying ? "Sending..." : "Notify Bills Ready"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunError(null);
                  setRunOpen(true);
                }}
                className="eco-btn-primary px-4 py-2.5 text-sm"
              >
                + Run Monthly Bills
              </button>
            </>
          }
        />

        {banner && (
          <div
            className="rounded-xl border px-4 py-3 text-sm"
            style={{
              backgroundColor: "var(--color-success-bg)",
              borderColor: "var(--color-success-border)",
              color: "var(--color-success-text)",
            }}
          >
            {banner}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Matching Bills"
            value={String(total)}
            badgeLabel={billingMonth || "All months"}
            badgeTone="info"
          />
          <StatCard
            label="Due in Next 5 Days (B9)"
            value={String(dueSoonBills.length)}
            badgeLabel="Unpaid upcoming"
            badgeTone={dueSoonBills.length > 0 ? "warning" : "success"}
          />
          <div className="eco-card flex flex-col justify-between p-5">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-text-muted)" }}
              >
                5-Day Due Reminders (W6)
              </p>
              <p className="mt-2 text-xs" style={{ color: "var(--color-text-muted)" }}>
                Queue WhatsApp reminders for all opted-in unpaid customers due
                within 5 days.
              </p>
            </div>
            <button
              type="button"
              disabled={isNotifying || dueSoonBills.length === 0}
              onClick={() => void handleSendDueSoonReminders()}
              className="eco-btn-secondary mt-3 w-full px-3 py-2 text-xs"
            >
              Send 5-Day Reminders ({dueSoonBills.length})
            </button>
          </div>
        </div>

        <section className="eco-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
          <input
            aria-label="Filter billing month"
            type="month"
            value={billingMonth}
            onChange={(e) => {
              setBillingMonth(e.target.value);
              setPage(1);
            }}
            className="eco-input px-3 py-2 text-sm"
          />
          <select
            aria-label="Filter by area"
            value={areaId}
            onChange={(e) => {
              setAreaId(e.target.value);
              setPage(1);
            }}
            className="eco-input px-3 py-2 text-sm"
          >
            <option value="all">All Areas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by bill status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="eco-input px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="unpaid">Unpaid</option>
            <option value="part_paid">Part Paid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </section>

        {error && <ErrorBanner message={error} onRetry={() => void loadBills()} />}

        <DataTable
          columns={columns}
          rows={bills}
          rowKey={(b) => b.id}
          isLoading={isLoading}
          emptyTitle="No bills for this filter"
          emptyDescription="Click '+ Run Monthly Bills' to generate bills for all active customers."
        />

        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={total}
          onPageChange={setPage}
        />

        {/* Monthly Bill Run Modal */}
        <Modal
          open={runOpen}
          title="Run Monthly Bills"
          description="Generates one bill per active customer using their plan rate. Already-billed customers are safely skipped."
          onClose={() => setRunOpen(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setRunOpen(false)}
                className="eco-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="bill-run-form"
                disabled={isRunning}
                className="eco-btn-primary px-4 py-2 text-xs"
              >
                {isRunning ? "Generating Bills..." : "Create Monthly Bills"}
              </button>
            </>
          }
        >
          <form
            id="bill-run-form"
            onSubmit={(e) => void handleRunBills(e)}
            className="space-y-4"
          >
            {runError && <ErrorBanner message={runError} />}
            <FormField id="run-month" label="Billing Month (YYYY-MM)" required>
              <input
                id="run-month"
                type="month"
                required
                value={runMonth}
                onChange={(e) => setRunMonth(e.target.value)}
                className="eco-input font-mono-numeric w-full px-3.5 py-2.5 text-sm"
              />
            </FormField>
            <FormField id="run-due" label="Due Date" required>
              <input
                id="run-due"
                type="date"
                required
                value={runDueDate}
                onChange={(e) => setRunDueDate(e.target.value)}
                className="eco-input font-mono-numeric w-full px-3.5 py-2.5 text-sm"
              />
            </FormField>
          </form>
        </Modal>

        {/* Record Payment Modal */}
        <Modal
          open={Boolean(payBill)}
          title="Record Payment"
          description={
            payBill
              ? `${payBill.customer_name} · ${payBill.billing_month} · Outstanding: ${formatCurrency(payBill.balance)}`
              : undefined
          }
          onClose={() => setPayBill(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setPayBill(null)}
                className="eco-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="payment-form"
                disabled={isPaying}
                className="eco-btn-primary px-4 py-2 text-xs"
              >
                {isPaying ? "Recording..." : "Save Payment"}
              </button>
            </>
          }
        >
          <form
            id="payment-form"
            onSubmit={(e) => void handleRecordPayment(e)}
            className="space-y-4"
          >
            {payError && <ErrorBanner message={payError} />}
            <FormField
              id="pay-amount"
              label="Amount Received (ZMW)"
              required
              helperText="Partial payments are supported; overpayments are blocked."
            >
              <input
                id="pay-amount"
                type="number"
                step="0.01"
                min="0.01"
                max={payBill?.balance}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="eco-input font-mono-numeric w-full px-3.5 py-2.5 text-sm"
              />
            </FormField>
            <FormField id="pay-method" label="Payment Method" required>
              <select
                id="pay-method"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="eco-input w-full px-3.5 py-2.5 text-sm"
              >
                <option value="mobile_money">Mobile Money</option>
                <option value="cash">Cash</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </FormField>
            <FormField
              id="pay-ref"
              label="Receipt / Reference Number"
              helperText="Optional transaction ID or receipt number"
            >
              <input
                id="pay-ref"
                type="text"
                value={payReference}
                onChange={(e) => setPayReference(e.target.value)}
                placeholder="e.g. MM-2026-8821"
                className="eco-input font-mono-numeric w-full px-3.5 py-2.5 text-sm"
              />
            </FormField>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
