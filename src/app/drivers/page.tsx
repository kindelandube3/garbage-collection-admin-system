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

interface DriverRow {
  id: string;
  employee_number: string;
  full_name: string;
  role_type: string;
  phone: string;
  licence_number: string | null;
  licence_expiry: string | null;
  licence_expiring_soon: boolean;
  status: string;
  vehicle_label: string;
  area_name: string;
}

export default function DriversPage() {
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [empNo, setEmpNo] = useState("");
  const [fullName, setFullName] = useState("");
  const [roleType, setRoleType] = useState("driver");
  const [phone, setPhone] = useState("");
  const [licenceNo, setLicenceNo] = useState("");
  const [licenceExpiry, setLicenceExpiry] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadDrivers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/drivers", { cache: "no-store" });
      const data = (await res.json()) as { drivers?: DriverRow[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load drivers");
      setDrivers(data.drivers || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load drivers");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDrivers();
  }, [loadDrivers]);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_number: empNo,
          full_name: fullName,
          role_type: roleType,
          phone,
          licence_number: licenceNo || undefined,
          licence_expiry: licenceExpiry || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to register driver");
      setModalOpen(false);
      setEmpNo("");
      setFullName("");
      setPhone("");
      await loadDrivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save driver");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch("/api/drivers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadDrivers();
  }

  const columns: DataTableColumn<DriverRow>[] = [
    {
      key: "name",
      header: "Driver / Crew",
      render: (d) => (
        <div>
          <p className="font-semibold">{d.full_name}</p>
          <p className="font-mono-numeric text-xs" style={{ color: "var(--color-text-muted)" }}>
            {d.employee_number} · {d.role_type}
          </p>
        </div>
      ),
    },
    { key: "phone", header: "Phone", render: (d) => <span className="font-mono-numeric text-xs">{d.phone}</span> },
    {
      key: "licence",
      header: "Licence & Expiry",
      render: (d) => (
        <div className="space-y-1">
          <p className="font-mono-numeric text-xs">{d.licence_number || "—"}</p>
          {d.licence_expiry && (
            <StatusBadge
              label={d.licence_expiring_soon ? `Expiring: ${d.licence_expiry}` : d.licence_expiry}
              tone={d.licence_expiring_soon ? "danger" : "neutral"}
            />
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Availability",
      render: (d) => (
        <select
          aria-label={`Availability for ${d.full_name}`}
          value={d.status}
          onChange={(e) => void handleStatusChange(d.id, e.target.value)}
          className="eco-input px-2.5 py-1 text-xs"
        >
          <option value="available">Available</option>
          <option value="assigned">Assigned</option>
          <option value="on_leave">On Leave</option>
          <option value="inactive">Inactive</option>
        </select>
      ),
    },
  ];

  return (
    <RoleNavBar>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Fleet Management"
          title="Drivers &"
          titleAccent="Crew"
          description="Register collection drivers and crew members, track availability, and monitor driving licence expiry alerts."
          actions={
            <button type="button" onClick={() => setModalOpen(true)} className="eco-btn-primary px-4 py-2.5 text-sm">
              + Register Driver / Crew
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Workforce" value={String(drivers.length)} badgeTone="info" />
          <StatCard label="Available Today" value={String(drivers.filter((d) => d.status === "available").length)} badgeTone="success" />
          <StatCard label="Licence Expiry Alerts" value={String(drivers.filter((d) => d.licence_expiring_soon).length)} badgeTone="danger" />
        </div>

        {error && <ErrorBanner message={error} onRetry={() => void loadDrivers()} />}

        <DataTable columns={columns} rows={drivers} rowKey={(d) => d.id} isLoading={isLoading} emptyTitle="No drivers or crew registered" emptyDescription="Add drivers and crew members to assign them to collection trucks and schedules." />

        <Modal open={modalOpen} title="Register Driver or Crew Member" onClose={() => setModalOpen(false)} footer={<><button type="button" onClick={() => setModalOpen(false)} className="eco-btn-secondary px-4 py-2 text-xs">Cancel</button><button type="submit" form="drv-form" disabled={isSaving} className="eco-btn-primary px-4 py-2 text-xs">Save</button></>}>
          <form id="drv-form" onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="d-emp" label="Employee Number" required>
                <input id="d-emp" type="text" required value={empNo} onChange={(e) => setEmpNo(e.target.value)} placeholder="EMP-101" className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
              <FormField id="d-role" label="Role Type">
                <select id="d-role" value={roleType} onChange={(e) => setRoleType(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm">
                  <option value="driver">Driver</option>
                  <option value="crew">Collection Crew</option>
                </select>
              </FormField>
            </div>
            <FormField id="d-name" label="Full Name" required>
              <input id="d-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="eco-input w-full px-3 py-2.5 text-sm" />
            </FormField>
            <FormField id="d-phone" label="Phone Number" required>
              <input id="d-phone" type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="d-lic" label="Driving Licence Number">
                <input id="d-lic" type="text" value={licenceNo} onChange={(e) => setLicenceNo(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
              <FormField id="d-exp" label="Licence Expiry Date">
                <input id="d-exp" type="date" value={licenceExpiry} onChange={(e) => setLicenceExpiry(e.target.value)} className="eco-input font-mono-numeric w-full px-3 py-2.5 text-sm" />
              </FormField>
            </div>
          </form>
        </Modal>
      </main>
    </RoleNavBar>
  );
}
