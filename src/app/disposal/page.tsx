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

interface DisposalRow {
  id: string;
  reference_code: string;
  facility_name: string;
  category_name: string;
  vehicle_label: string;
  driver_name: string;
  assignment_ref: string;
  quantity_kg: number;
  disposal_method: string;
  disposed_at: string;
}

interface SimpleOption {
  id: string;
  name: string;
}

export default function DisposalPage() {
  const [records, setRecords] = useState<DisposalRow[]>([]);
  const [categories, setCategories] = useState<SimpleOption[]>([]);
  const [facilities, setFacilities] = useState<SimpleOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [facilityId, setFacilityId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [quantityKg, setQuantityKg] = useState("1500");
  const [method, setMethod] = useState("landfill");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/disposal", { cache: "no-store" });
      const data = (await res.json()) as {
        records?: DisposalRow[];
        categories?: SimpleOption[];
        facilities?: SimpleOption[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to load disposal data");
      setRecords(data.records || []);
      setCategories(data.categories || []);
      setFacilities(data.facilities || []);
      if (!facilityId && data.facilities?.[0]) setFacilityId(data.facilities[0].id);
      if (!categoryId && data.categories?.[0]) setCategoryId(data.categories[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load disposal");
    } finally {
      setIsLoading(false);
    }
  }, [facilityId, categoryId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/disposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facility_id: facilityId,
          waste_category_id: categoryId,
          quantity_kg: Number(quantityKg),
          disposal_method: method,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save disposal");
      setModalOpen(false);
      setNotes("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save disposal");
    } finally {
      setIsSaving(false);
    }
  }

  const totalKg = records.reduce((s, r) => s + r.quantity_kg, 0);

  const columns: DataTableColumn<DisposalRow>[] = [
    {
      key: "ref",
      header: "Reference",
      render: (r) => (
        <span className="font-mono-numeric text-xs font-semibold" style={{ color: "var(--color-primary-soft)" }}>
          {r.reference_code}
        </span>
      ),
    },
    { key: "fac", header: "Disposal Facility", render: (r) => <span className="font-semibold">{r.facility_name}</span> },
    { key: "cat", header: "Waste Category", render: (r) => <StatusBadge label={r.category_name} tone="info" /> },
    { key: "qty", header: "Weight (kg)", align: "right", render: (r) => <span className="font-mono-numeric font-semibold">{r.quantity_kg.toLocaleString()} kg</span> },
    { key: "date", header: "Disposed At", align: "right", render: (r) => <span className="font-mono-numeric text-xs" style={{ color: "var(--color-text-muted)" }}>{r.disposed_at.slice(0, 10)}</span> },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Waste Management"
          title="Waste Disposal"
          titleAccent="Records"
          description="Record landfill, recycling, and composting drop-offs and reconcile disposed tonnage against collected routes."
          actions={
            <button
              type="button"
              disabled={facilities.length === 0 || categories.length === 0}
              onClick={() => setModalOpen(true)}
              className="eco-btn-primary px-4 py-2.5 text-sm"
            >
              + Record Disposal
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Disposed" value={`${totalKg.toLocaleString()} kg`} badgeTone="success" />
          <StatCard label="Active Facilities" value={String(facilities.length)} badgeTone="info" />
          <StatCard label="Waste Categories" value={String(categories.length)} badgeTone="neutral" />
        </div>

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        <DataTable columns={columns} rows={records} rowKey={(r) => r.id} isLoading={isLoading} emptyTitle="No disposal records logged" emptyDescription="Record weighbridge or facility drop-off transactions to track waste volumes." />

        <Modal open={modalOpen} title="Record Waste Disposal" onClose={() => setModalOpen(false)} footer={<><button type="button" onClick={() => setModalOpen(false)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button><button type="submit" form="disp-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">Save Record</button></>}>
          <form id="disp-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <FormField id="dp-fac" label="Disposal Facility" required>
              <select id="dp-fac" value={facilityId} onChange={(e) => setFacilityId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </FormField>
            <FormField id="dp-cat" label="Waste Category" required>
              <select id="dp-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="dp-qty" label="Quantity (kg)" required>
                <input id="dp-qty" type="number" min="1" step="10" required value={quantityKg} onChange={(e) => setQuantityKg(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
              <FormField id="dp-meth" label="Method">
                <select id="dp-meth" value={method} onChange={(e) => setMethod(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="landfill">Landfill</option>
                  <option value="recycling">Recycling</option>
                  <option value="composting">Composting</option>
                  <option value="transfer">Transfer Station</option>
                </select>
              </FormField>
            </div>
            <FormField id="dp-notes" label="Notes">
              <textarea id="dp-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="eco-input w-full p-3 text-sm" />
            </FormField>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
