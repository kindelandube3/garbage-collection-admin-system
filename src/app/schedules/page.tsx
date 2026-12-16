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
import { VALID_COLLECTION_DAYS } from "@/repositories/areaRepository";

interface ScheduleRow {
  id: string;
  title: string;
  area_name: string;
  vehicle_label: string;
  driver_name: string;
  collection_day: string;
  recurrence: string;
  start_time: string;
  estimated_duration_mins: number;
  is_active: boolean;
}

interface LookupOption {
  id: string;
  name?: string;
  full_name?: string;
  registration_number?: string;
}

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleRow[]>([]);
  const [areas, setAreas] = useState<LookupOption[]>([]);
  const [vehicles, setVehicles] = useState<LookupOption[]>([]);
  const [drivers, setDrivers] = useState<LookupOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [areaId, setAreaId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [collectionDay, setCollectionDay] = useState("Monday");
  const [startTime, setStartTime] = useState("07:00");
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [scRes, arRes, flRes, drRes] = await Promise.all([
        fetch("/api/schedules", { cache: "no-store" }),
        fetch("/api/areas", { cache: "no-store" }),
        fetch("/api/fleet", { cache: "no-store" }),
        fetch("/api/drivers", { cache: "no-store" }),
      ]);
      const scData = (await scRes.json()) as {
        schedules?: ScheduleRow[];
        error?: string;
      };
      if (!scRes.ok) throw new Error(scData.error || "Failed to load schedules");
      setSchedules(scData.schedules || []);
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
      setError(err instanceof Error ? err.message : "Failed to load schedules");
    } finally {
      setIsLoading(false);
    }
  }, [areaId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          area_id: areaId,
          vehicle_id: vehicleId || null,
          driver_id: driverId || null,
          collection_day: collectionDay,
          start_time: startTime,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to create schedule");
      setModalOpen(false);
      setTitle("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save schedule");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleGenerateToday() {
    setError(null);
    setBanner(null);
    try {
      const targetDate = new Date().toISOString().slice(0, 10);
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate", targetDate }),
      });
      const data = (await res.json()) as {
        createdCount?: number;
        dayName?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to generate");
      setBanner(
        `Generated ${data.createdCount || 0} assignment(s) for ${data.dayName} (${targetDate}). Existing dispatches were skipped.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    }
  }

  async function handleToggle(row: ScheduleRow) {
    await fetch("/api/schedules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, is_active: !row.is_active }),
    });
    await loadData();
  }

  const columns: DataTableColumn<ScheduleRow>[] = [
    { key: "title", header: "Schedule", render: (s) => <span className="font-semibold">{s.title}</span> },
    { key: "area", header: "Area", render: (s) => <span className="text-xs">{s.area_name}</span> },
    {
      key: "day",
      header: "Recurrence & Time",
      render: (s) => (
        <span className="font-mono-numeric text-xs">
          {s.collection_day} · {s.start_time} ({s.recurrence})
        </span>
      ),
    },
    {
      key: "team",
      header: "Assigned Team",
      render: (s) => (
        <div className="text-xs">
          <p className="font-mono-numeric">{s.vehicle_label}</p>
          <p style={{ color: "var(--color-text-muted)" }}>{s.driver_name}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <StatusBadge
          label={s.is_active ? "Active" : "Paused"}
          tone={s.is_active ? "success" : "neutral"}
          withDot
        />
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (s) => (
        <button type="button" onClick={() => void handleToggle(s)} className="eco-btn-secondary px-3 py-1 text-xs">
          {s.is_active ? "Pause" : "Activate"}
        </button>
      ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Collection Operations"
          title="Collection"
          titleAccent="Schedules"
          description="Configure recurring area pickup schedules, assign trucks and drivers, and generate duplicate-safe daily dispatches."
          actions={
            <>
              <button type="button" onClick={() => void handleGenerateToday()} className="eco-btn-secondary px-4 py-2 text-xs">
                Generate Today&apos;s Dispatches
              </button>
              <button type="button" onClick={() => setModalOpen(true)} className="eco-btn-primary px-4 py-2.5 text-sm">
                + New Schedule
              </button>
            </>
          }
        />

        {banner && (
          <div className="rounded-xl border px-4 py-3 text-sm" style={{ backgroundColor: "var(--color-success-bg)", borderColor: "var(--color-success-border)", color: "var(--color-success-text)" }}>
            {banner}
          </div>
        )}
        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        <DataTable columns={columns} rows={schedules} rowKey={(s) => s.id} isLoading={isLoading} emptyTitle="No recurring schedules yet" emptyDescription="Create a recurring schedule to automate daily route assignments." />

        <Modal
          open={modalOpen}
          title="Create Collection Schedule"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setModalOpen(false)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button>
              <button type="submit" form="sched-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">Save Schedule</button>
            </>
          }
        >
          <form id="sched-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <FormField id="sc-title" label="Schedule Title" required>
              <input id="sc-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Northside Morning Route" className="eco-input w-full px-3 py-2.5 text-sm" />
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="sc-area" label="Area" required>
                <select id="sc-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </FormField>
              <FormField id="sc-day" label="Collection Day" required>
                <select id="sc-day" value={collectionDay} onChange={(e) => setCollectionDay(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  {VALID_COLLECTION_DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField id="sc-time" label="Start Time" required>
                <input id="sc-time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
              <FormField id="sc-veh" label="Truck">
                <select id="sc-veh" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="">Unassigned</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number}</option>)}
                </select>
              </FormField>
              <FormField id="sc-drv" label="Driver">
                <select id="sc-drv" value={driverId} onChange={(e) => setDriverId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="">Unassigned</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
                </select>
              </FormField>
            </div>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
