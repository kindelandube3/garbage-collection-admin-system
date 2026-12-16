"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import { RoleNavBar } from "@/components/RoleNavBar";
import {
  DataTable,
  type DataTableColumn,
  ErrorBanner,
  FormField,
  Modal,
  PageHeader,
  StatusBadge,
} from "@/components/ui";

interface RequestRow {
  id: string;
  reference_code: string;
  customer_name: string;
  area_name: string;
  address: string;
  category: string;
  priority: string;
  requested_date: string;
  status: string;
}

export default function RequestsPage() {
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState("extra_pickup");
  const [priority, setPriority] = useState("normal");
  const [requestedDate, setRequestedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const qs = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const res = await fetch(`/api/requests${qs}`, { cache: "no-store" });
      const data = (await res.json()) as {
        requests?: RequestRow[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load requests");
      setRows(data.requests || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          address,
          category,
          priority,
          requested_date: requestedDate,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to register request");
      setModalOpen(false);
      setCustomerName("");
      setAddress("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save request");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch("/api/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  }

  const columns: DataTableColumn<RequestRow>[] = [
    {
      key: "ref",
      header: "Reference",
      render: (r) => (
        <span className="font-mono-numeric text-xs font-semibold" style={{ color: "var(--color-primary-soft)" }}>
          {r.reference_code}
        </span>
      ),
    },
    {
      key: "cust",
      header: "Customer & Address",
      render: (r) => (
        <div>
          <p className="font-semibold">{r.customer_name}</p>
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>{r.address}</p>
        </div>
      ),
    },
    {
      key: "cat",
      header: "Category",
      render: (r) => <span className="text-xs capitalize">{r.category.replace("_", " ")}</span>,
    },
    {
      key: "prio",
      header: "Priority",
      render: (r) => (
        <StatusBadge
          label={r.priority}
          tone={r.priority === "urgent" || r.priority === "high" ? "danger" : "info"}
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusBadge
          label={r.status.replace("_", " ")}
          tone={
            r.status === "completed"
              ? "success"
              : r.status === "rejected" || r.status === "cancelled"
                ? "danger"
                : "warning"
          }
          withDot
        />
      ),
    },
    {
      key: "actions",
      header: "Advance",
      align: "right",
      render: (r) => (
        <select
          aria-label={`Change status for ${r.reference_code}`}
          value={r.status}
          onChange={(e) => void handleStatusChange(r.id, e.target.value)}
          className="eco-input px-2.5 py-1 text-xs"
        >
          <option value="new">New</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Collection Operations"
          title="Collection"
          titleAccent="Requests"
          description="Review, approve, assign, and complete special pickup, bulk waste, and commercial bin requests."
          actions={
            <button type="button" onClick={() => setModalOpen(true)} className="eco-btn-primary px-4 py-2.5 text-sm">
              + Register Request
            </button>
          }
        />

        <section className="eco-card flex items-center gap-3 p-4">
          <select aria-label="Filter status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="eco-input px-3 py-2 text-sm">
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="assigned">Assigned</option>
            <option value="completed">Completed</option>
          </select>
        </section>

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} isLoading={isLoading} emptyTitle="No collection requests" emptyDescription="Customer and staff pickup requests will appear here." />

        <Modal
          open={modalOpen}
          title="Register Collection Request"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button>
              <button type="submit" form="req-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">Save Request</button>
            </>
          }
        >
          <form id="req-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <FormField id="rq-cust" label="Customer Name" required>
              <input id="rq-cust" type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm" />
            </FormField>
            <FormField id="rq-addr" label="Pickup Address" required>
              <input id="rq-addr" type="text" required value={address} onChange={(e) => setAddress(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm" />
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField id="rq-cat" label="Category">
                <select id="rq-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="extra_pickup">Extra Pickup</option>
                  <option value="bulk_waste">Bulk Waste</option>
                  <option value="recycling">Recycling</option>
                  <option value="commercial_bin">Commercial Bin</option>
                </select>
              </FormField>
              <FormField id="rq-prio" label="Priority">
                <select id="rq-prio" value={priority} onChange={(e) => setPriority(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </FormField>
              <FormField id="rq-date" label="Requested Date">
                <input id="rq-date" type="date" value={requestedDate} onChange={(e) => setRequestedDate(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
            </div>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
