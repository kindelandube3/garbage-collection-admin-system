import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { updateVehicle } from "@/repositories/enterpriseRepository";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession(request, ["admin", "fleet_manager"]);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const vehicle = await updateVehicle(auth.session.companyId, id, body);
    return NextResponse.json({ vehicle }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update vehicle" },
      { status: 400 }
    );
  }
}
