import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import {
  createAssignment,
  listAssignments,
  updateAssignment,
} from "@/repositories/enterpriseRepository";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "operations",
    "supervisor",
    "fleet_manager",
  ]);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const sp = request.nextUrl.searchParams;
    const assignments = await listAssignments(auth.session.companyId, {
      status: sp.get("status") || undefined,
      date: sp.get("date") || undefined,
    });
    return NextResponse.json({ assignments }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load tracking" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "operations",
    "supervisor",
  ]);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const assignment = await createAssignment(
      auth.session.companyId,
      auth.session.userId,
      {
        area_id: String(body.area_id || ""),
        customer_id: body.customer_id ? String(body.customer_id) : null,
        vehicle_id: body.vehicle_id ? String(body.vehicle_id) : null,
        driver_id: body.driver_id ? String(body.driver_id) : null,
        scheduled_date: String(
          body.scheduled_date || new Date().toISOString().slice(0, 10)
        ),
        notes: body.notes ? String(body.notes) : undefined,
      }
    );
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create assignment" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiSession(request, [
    "admin",
    "operations",
    "supervisor",
    "fleet_manager",
  ]);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = String(body.id || "");
    const { id: _ignored, ...patch } = body;
    void _ignored;
    const assignment = await updateAssignment(auth.session.companyId, id, patch);
    return NextResponse.json({ assignment }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update assignment" },
      { status: 400 }
    );
  }
}
