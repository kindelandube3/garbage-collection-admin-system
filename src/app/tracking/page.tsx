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

interface AssignmentRow {
  id: string;
  reference_code: string;
  area_name: string;
  vehicle_label: string;
  driver_name: string;
  scheduled_date: string;
  status: string;
  waste_collected_kg: number;
  notes: string | null;
  exception_reason: string | null;
}

interface LookupOption {
  id: string;
  name?: string;
  full_name?: string;
  registration_number?: string;
}

export default function TrackingPage() {
  const [rows, setRows] = useState<AssignmentRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [areas, setAreas] = useState<LookupOption[]>([]);
  const [vehicles, setVehicles] = useState<LookupOption[]>([]);
  const [drivers, setDrivers] = useState<LookupOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [areaId, setAreaId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [scheduledDate, setScheduledDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [completeTarget, setCompleteTarget] = useState<AssignmentRow | null>(
    null
  );
  const [wasteKg, setWasteKg] = useState("1250");
  const [nextStatus, setNextStatus] = useState("completed");
  const [exceptionReason, setExceptionReason] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const qs = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      const [trRes, arRes, flRes, drRes] = await Promise.all([
        fetch(`/api/tracking${qs}`, { cache: "no-store" }),
        fetch("/api/areas", { cache: "no-store" }),
        fetch("/api/fleet", { cache: "no-store" }),
        fetch("/api/drivers", { cache: "no-store" }),
      ]);
      const trData = (await trRes.json()) as {
        assignments?: AssignmentRow[];
        error?: string;
      };
      if (!trRes.ok) throw new Error(trData.error || "Failed to load tracking");
      setRows(trData.assignments || []);

      if (arRes.ok) {
        const d = (await arRes.json()) as { areas?: LookupOption[] };
        setAreas(d.areas || []);
        if (!areaId && d.areas?.[0]) setAreaId(d.areas[0].id);
      }
      if (flRes.ok) {
        const d = (await flRes.json()) as { vehicles?: LookupOption[] };
        setVehicles(d.vehicles || []);
      }
      if (drRes.ok) {
        const d = (await drRes.json()) as { drivers?: LookupOption[] };
        setDrivers(d.drivers || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tracking");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, areaId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area_id: areaId,
          vehicle_id: vehicleId || null,
          driver_id: driverId || null,
          scheduled_date: scheduledDate,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to create assignment");
      setCreateOpen(false);
      setNotes("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleQuickStatus(id: string, status: string) {
    await fetch("/api/tracking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  }

  async function handleCompleteSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!completeTarget) return;
    setIsSaving(true);
    try {
      await fetch("/api/tracking", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: completeTarget.id,
          status: nextStatus,
          waste_collected_kg: nextStatus === "completed" ? Number(wasteKg) : 0,
          exception_reason:
            nextStatus === "missed" || nextStatus === "cancelled"
              ? exceptionReason
              : null,
        }),
      });
      setCompleteTarget(null);
      await loadData();
    } finally {
      setIsSaving(false);
    }
  }

  const columns: DataTableColumn<AssignmentRow>[] = [
    {
      key: "ref",
      header: "Reference",
      render: (r) => (
        <span
          className="font-mono-numeric text-xs font-semibold"
          style={{ color: "var(--color-primary-soft)" }}
        >
          {r.reference_code}
        </span>
      ),
    },
    {
      key: "area",
      header: "Area & Date",
      render: (r) => (
        <div>
          <p className="font-semibold">{r.area_name}</p>
          <p
            className="font-mono-numeric text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            {r.scheduled_date}
          </p>
        </div>
      ),
    },
    {
      key: "team",
      header: "Truck & Driver",
      render: (r) => (
        <div className="text-xs">
          <p className="font-mono-numeric font-medium">{r.vehicle_label}</p>
          <p style={{ color: "var(--color-text-muted)" }}>{r.driver_name}</p>
        </div>
      ),
    },
    {
      key: "kg",
      header: "Collected (kg)",
      align: "right",
      render: (r) => (
        <span className="font-mono-numeric font-semibold">
          {r.waste_collected_kg.toLocaleString()} kg
        </span>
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
              : r.status === "in_progress"
                ? "info"
                : r.status === "missed" || r.status === "cancelled"
                  ? "danger"
                  : "warning"
          }
          withDot
        />
      ),
    },
    {
      key: "actions",
      header: "Workflow",
      align: "right",
      render: (r) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          {(r.status === "scheduled" || r.status === "assigned") && (
            <button
              type="button"
              onClick={() => void handleQuickStatus(r.id, "in_progress")}
              className="eco-btn-secondary px-2.5 py-1 text-xs"
            >
              Start Route
            </button>
          )}
          {r.status !== "completed" && r.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => {
                setCompleteTarget(r);
                setNextStatus("completed");
                setWasteKg(String(r.waste_collected_kg || 1200));
                setExceptionReason("");
              }}
              className="eco-btn-primary px-2.5 py-1 text-xs"
            >
              Update Status
            </button>
          )}
        </div>
      ),
    },
  ];

  const completedKg = rows.reduce((s, r) => s + r.waste_collected_kg, 0);

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Collection Operations"
          title="Collection"
          titleAccent="Tracking"
          description="Track scheduled, active, completed, and missed waste collection routes with collected weight and exception logs."
          actions={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="eco-btn-primary px-4 py-2.5 text-sm"
            >
              + New Dispatch
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <StatCard label="Total Dispatches" value={String(rows.length)} badgeTone="info" />
          <StatCard
            label="In Progress"
            value={String(rows.filter((r) => r.status === "in_progress").length)}
            badgeTone="warning"
          />
          <StatCard
            label="Completed"
            value={String(rows.filter((r) => r.status === "completed").length)}
            badgeTone="success"
          />
          <StatCard
            label="Waste Collected"
            value={`${completedKg.toLocaleString()} kg`}
            badgeTone="success"
          />
        </div>

        <section className="eco-card flex flex-wrap items-center gap-3 p-4">
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="eco-input px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="missed">Missed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </section>

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          emptyTitle="No collection assignments found"
          emptyDescription="Create a new dispatch or generate assignments from Collection Schedules."
        />

        <Modal
          open={createOpen}
          title="New Collection Dispatch"
          onClose={() => setCreateOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setCreateOpen(false)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button>
              <button type="submit" form="dispatch-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">
                {isSaving ? "Saving..." : "Create Dispatch"}
              </button>
            </>
          }
        >
          <form id="dispatch-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <FormField id="tr-area" label="Operating Area" required>
              <select id="tr-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </FormField>
            <FormField id="tr-date" label="Scheduled Date" required>
              <input id="tr-date" type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="tr-veh" label="Garbage Truck">
                <select id="tr-veh" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="">Unassigned</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number}</option>)}
                </select>
              </FormField>
              <FormField id="tr-drv" label="Driver">
                <select id="tr-drv" value={driverId} onChange={(e) => setDriverId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="">Unassigned</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
                </select>
              </FormField>
            </div>
            <FormField id="tr-notes" label="Operational Notes">
              <textarea id="tr-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="eco-input w-full p-3 text-sm" />
            </FormField>
          </form>
        </Modal>

        <Modal
          open={Boolean(completeTarget)}
          title={`Update ${completeTarget?.reference_code || ""}`}
          onClose={() => setCompleteTarget(null)}
          footer={
            <>
              <button type="button" onClick={() => setCompleteTarget(null)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button>
              <button type="submit" form="complete-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">Save Update</button>
            </>
          }
        >
          <form id="complete-form" onSubmit={(e) => void handleCompleteSubmit(e)} className="space-y-4">
            <FormField id="up-status" label="New Status" required>
              <select id="up-status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                <option value="completed">Completed</option>
                <option value="missed">Missed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </FormField>
            {nextStatus === "completed" ? (
              <FormField id="up-kg" label="Waste Collected (kg)" required>
                <input id="up-kg" type="number" min="0" step="10" value={wasteKg} onChange={(e) => setWasteKg(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
            ) : (
              <FormField id="up-reason" label="Exception / Cancellation Reason" required>
                <textarea id="up-reason" rows={3} required value={exceptionReason} onChange={(e) => setExceptionReason(e.target.value)} className="eco-input w-full p-3 text-sm" />
              </FormField>
            )}
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
