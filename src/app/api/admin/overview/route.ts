import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { getAdminOverview } from "@/services/adminService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const overview = await getAdminOverview(auth.session.companyId);
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load admin overview";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
