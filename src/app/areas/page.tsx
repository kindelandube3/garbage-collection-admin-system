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
import { VALID_COLLECTION_DAYS } from "@/repositories/areaRepository";

interface AreaRow {
  id: string;
  name: string;
  collection_day: string;
  customer_count: number;
  updated_at: string;
}

export default function AreasPage() {
  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<AreaRow | null>(null);
  const [name, setName] = useState("");
  const [collectionDay, setCollectionDay] = useState<string>("Monday");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadAreas = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/areas", { cache: "no-store" });
      const data = (await res.json()) as { areas?: AreaRow[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load areas");
      setAreas(data.areas || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load areas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAreas();
  }, [loadAreas]);

  function openCreateModal() {
    setEditingArea(null);
    setName("");
    setCollectionDay("Monday");
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(area: AreaRow) {
    setEditingArea(area);
    setName(area.name);
    setCollectionDay(area.collection_day);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      const url = editingArea ? `/api/areas/${editingArea.id}` : "/api/areas";
      const method = editingArea ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, collection_day: collectionDay }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save area");
      setModalOpen(false);
      await loadAreas();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save area");
    } finally {
      setIsSaving(false);
    }
  }

  const totalAssignedCustomers = areas.reduce(
    (sum, a) => sum + (a.customer_count || 0),
    0
  );

  const columns: DataTableColumn<AreaRow>[] = [
    {
      key: "name",
      header: "Collection Area",
      render: (row) => <span className="font-semibold">{row.name}</span>,
    },
    {
      key: "day",
      header: "Usual Collection Day",
      render: (row) => (
        <StatusBadge label={row.collection_day} tone="success" withDot />
      ),
    },
    {
      key: "customers",
      header: "Active Customers",
      align: "right",
      render: (row) => (
        <span className="font-mono-numeric font-semibold">
          {row.customer_count}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <button
          type="button"
          onClick={() => openEditModal(row)}
          className="eco-btn-secondary px-3 py-1.5 text-xs"
        >
          Edit
        </button>
      ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Collection Operations"
          title="Collection Areas &"
          titleAccent="Routes"
          description="Manage service zones and each area's usual weekly waste collection day."
          actions={
            <button
              type="button"
              onClick={openCreateModal}
              className="eco-btn-primary px-4 py-2.5 text-sm"
            >
              + Add Area
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Service Areas"
            value={String(areas.length)}
            badgeLabel="Active routes"
            badgeTone="success"
          />
          <StatCard
            label="Assigned Active Customers"
            value={String(totalAssignedCustomers)}
            badgeLabel="Across all zones"
            badgeTone="info"
          />
          <StatCard
            label="Collection Schedule"
            value="Weekly"
            badgeLabel="Day-of-week routing"
            badgeTone="neutral"
          />
        </div>

        {error && (
          <ErrorBanner
            message={error}
            onRetry={() => void loadAreas()}
          />
        )}

        <DataTable
          columns={columns}
          rows={areas}
          rowKey={(row) => row.id}
          isLoading={isLoading}
          emptyTitle="No collection areas yet"
          emptyDescription="Add your first service area and assign its weekly pickup day."
          emptyAction={
            <button
              type="button"
              onClick={openCreateModal}
              className="eco-btn-primary px-4 py-2 text-sm"
            >
              + Add Area
            </button>
          }
        />

        <Modal
          open={modalOpen}
          title={editingArea ? "Edit Collection Area" : "Add Collection Area"}
          description="Set the area name and its usual weekly collection day."
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="eco-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="area-form"
                disabled={isSaving}
                className="eco-btn-primary px-4 py-2 text-xs"
              >
                {isSaving ? "Saving..." : editingArea ? "Save Changes" : "Create Area"}
              </button>
            </>
          }
        >
          <form
            id="area-form"
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4"
          >
            {formError && <ErrorBanner message={formError} />}
            <FormField id="area-name" label="Area Name" required>
              <input
                id="area-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Woodlands Extension"
                className="eco-input w-full px-3.5 py-2.5 text-sm"
              />
            </FormField>

            <FormField id="area-day" label="Usual Collection Day" required>
              <select
                id="area-day"
                name="collection_day"
                value={collectionDay}
                onChange={(e) => setCollectionDay(e.target.value)}
                className="eco-input w-full px-3.5 py-2.5 text-sm"
              >
                {VALID_COLLECTION_DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </FormField>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
