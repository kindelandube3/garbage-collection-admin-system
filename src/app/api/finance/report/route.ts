import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { getFinanceReport } from "@/services/billingService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    const report = await getFinanceReport({
      companyId: auth.session.companyId,
      billingMonth: sp.get("billingMonth") || undefined,
      areaId: sp.get("areaId") || undefined,
      status: sp.get("status") || undefined,
    });
    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load finance report";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
