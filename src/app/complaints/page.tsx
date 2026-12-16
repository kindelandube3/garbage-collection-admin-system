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
  StatCard,
  StatusBadge,
} from "@/components/ui";

interface ComplaintRow {
  id: string;
  reference_code: string;
  customer_name: string;
  category: string;
  priority: string;
  description: string;
  status: string;
  assigned_staff_name: string;
  created_at: string;
}

export default function ComplaintsPage() {
  const [rows, setRows] = useState<ComplaintRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [category, setCategory] = useState("missed_collection");
  const [priority, setPriority] = useState("high");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const qs = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const res = await fetch(`/api/complaints${qs}`, { cache: "no-store" });
      const data = (await res.json()) as {
        complaints?: ComplaintRow[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load complaints");
      setRows(data.complaints || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load complaints");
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
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          category,
          priority,
          description,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to log complaint");
      setModalOpen(false);
      setCustomerName("");
      setDescription("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save complaint");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch("/api/complaints", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  }

  const columns: DataTableColumn<ComplaintRow>[] = [
    {
      key: "ref",
      header: "Ticket",
      render: (c) => (
        <span className="font-mono-numeric text-xs font-semibold" style={{ color: "var(--color-primary-soft)" }}>
          {c.reference_code}
        </span>
      ),
    },
    {
      key: "cust",
      header: "Customer & Issue",
      render: (c) => (
        <div>
          <p className="font-semibold">{c.customer_name}</p>
          <p className="line-clamp-1 text-xs" style={{ color: "var(--color-text-muted)" }}>
            {c.description}
          </p>
        </div>
      ),
    },
    { key: "cat", header: "Category", render: (c) => <span className="text-xs capitalize">{c.category.replace("_", " ")}</span> },
    {
      key: "prio",
      header: "Priority",
      render: (c) => (
        <StatusBadge label={c.priority} tone={c.priority === "urgent" || c.priority === "high" ? "danger" : "info"} />
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (c) => (
        <select
          aria-label={`Status for ${c.reference_code}`}
          value={c.status}
          onChange={(e) => void handleStatusChange(c.id, e.target.value)}
          className="eco-input px-2.5 py-1 text-xs"
        >
          <option value="open">Open</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      ),
    },
  ];

  const openCount = rows.filter(
    (c) => c.status !== "resolved" && c.status !== "closed"
  ).length;

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Customer Management"
          title="Complaints &"
          titleAccent="Feedback"
          description="Log customer service issues, track investigations, and close resolutions cleanly."
          actions={
            <button type="button" onClick={() => setModalOpen(true)} className="eco-btn-primary px-4 py-2.5 text-sm">
              + Register Complaint
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Tickets" value={String(rows.length)} badgeTone="info" />
          <StatCard label="Open / Investigating" value={String(openCount)} badgeTone={openCount > 0 ? "warning" : "success"} />
          <StatCard label="Resolved / Closed" value={String(rows.length - openCount)} badgeTone="success" />
        </div>

        <section className="eco-card flex items-center gap-3 p-4">
          <select aria-label="Filter complaint status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="eco-input px-3 py-2 text-sm">
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </section>

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        <DataTable columns={columns} rows={rows} rowKey={(c) => c.id} isLoading={isLoading} emptyTitle="No complaints logged" emptyDescription="Customer complaints and service feedback will appear here." />

        <Modal open={modalOpen} title="Register Customer Complaint" onClose={() => setModalOpen(false)} footer={<><button type="button" onClick={() => setModalOpen(false)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button><button type="submit" form="cmp-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">Log Complaint</button></>}>
          <form id="cmp-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <FormField id="c-cust" label="Customer Name" required>
              <input id="c-cust" type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm" />
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="c-cat" label="Category">
                <select id="c-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="missed_collection">Missed Collection</option>
                  <option value="billing_dispute">Billing Dispute</option>
                  <option value="damaged_bin">Damaged Bin</option>
                  <option value="service_delay">Service Delay</option>
                  <option value="driver_conduct">Driver Conduct</option>
                  <option value="other">Other</option>
                </select>
              </FormField>
              <FormField id="c-prio" label="Priority">
                <select id="c-prio" value={priority} onChange={(e) => setPriority(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </FormField>
            </div>
            <FormField id="c-desc" label="Description" required>
              <textarea id="c-desc" rows={4} required value={description} onChange={(e) => setDescription(e.target.value)} className="eco-input w-full p-3 text-sm" />
            </FormField>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
