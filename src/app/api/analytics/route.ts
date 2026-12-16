import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import {
  listAssignments,
  listComplaints,
  listDisposalData,
  listDrivers,
  listRequests,
  listVehicles,
} from "@/repositories/enterpriseRepository";
import { getDashboardSummary } from "@/services/dashboardService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "finance",
    "operations",
    "supervisor",
    "fleet_manager",
  ]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const companyId = auth.session.companyId;
    const base = await getDashboardSummary(companyId);

    // Gracefully load enterprise tables if 0003 migration is applied
    let enterpriseReady = true;
    let fleetStats = { total: 0, available: 0, underMaintenance: 0 };
    let driverStats = { total: 0, available: 0, licenceExpiring: 0 };
    let opsStats = {
      totalAssignments: 0,
      completed: 0,
      missed: 0,
      completionRate: 0,
      wasteCollectedKg: 0,
      wasteDisposedKg: 0,
      openComplaints: 0,
      pendingRequests: 0,
    };
    let wasteByCategory: Array<{ name: string; kg: number }> = [];

    try {
      const [fleet, drivers, assignments, requests, complaints, disposal] =
        await Promise.all([
          listVehicles(companyId),
          listDrivers(companyId),
          listAssignments(companyId),
          listRequests(companyId),
          listComplaints(companyId),
          listDisposalData(companyId),
        ]);

      fleetStats = {
        total: fleet.vehicles.length,
        available: fleet.vehicles.filter((v) => v.status === "available").length,
        underMaintenance: fleet.vehicles.filter(
          (v) => v.status === "under_maintenance"
        ).length,
      };
      driverStats = {
        total: drivers.length,
        available: drivers.filter((d) => d.status === "available").length,
        licenceExpiring: drivers.filter((d) => d.licence_expiring_soon).length,
      };

      const completed = assignments.filter((a) => a.status === "completed").length;
      const missed = assignments.filter((a) => a.status === "missed").length;
      const wasteCollectedKg = assignments.reduce(
        (s, a) => s + a.waste_collected_kg,
        0
      );
      const wasteDisposedKg = disposal.records.reduce(
        (s, r) => s + r.quantity_kg,
        0
      );

      opsStats = {
        totalAssignments: assignments.length,
        completed,
        missed,
        completionRate:
          completed + missed > 0
            ? Number(((completed / (completed + missed)) * 100).toFixed(1))
            : 0,
        wasteCollectedKg,
        wasteDisposedKg,
        openComplaints: complaints.filter(
          (c) => c.status !== "resolved" && c.status !== "closed"
        ).length,
        pendingRequests: requests.filter(
          (r) => r.status === "new" || r.status === "under_review"
        ).length,
      };

      const catMap = new Map<string, number>();
      for (const r of disposal.records) {
        catMap.set(
          r.category_name || "General",
          (catMap.get(r.category_name || "General") || 0) + r.quantity_kg
        );
      }
      wasteByCategory = Array.from(catMap.entries()).map(([name, kg]) => ({
        name,
        kg,
      }));
    } catch {
      enterpriseReady = false;
    }

    return NextResponse.json(
      {
        enterpriseReady,
        ...base,
        fleetStats,
        driverStats,
        opsStats,
        wasteByCategory,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load analytics",
      },
      { status: 500 }
    );
  }
}
