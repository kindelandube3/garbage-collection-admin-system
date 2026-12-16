import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { getBillsDueInNext5Days } from "@/services/billingService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const result = await getBillsDueInNext5Days(auth.session.companyId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load due-soon bills";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
