import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { getBillsList } from "@/services/billingService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    const result = await getBillsList({
      companyId: auth.session.companyId,
      billingMonth: sp.get("billingMonth") || undefined,
      status: sp.get("status") || undefined,
      areaId: sp.get("areaId") || undefined,
      page: Number(sp.get("page") || 1),
      pageSize: Number(sp.get("pageSize") || 20),
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load bills";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
