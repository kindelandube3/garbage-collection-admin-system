import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { ValidationError } from "@/services/areaService";
import { getRecentPayments, recordBillPayment } from "@/services/billingService";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const payments = await getRecentPayments(auth.session.companyId, 50);
    return NextResponse.json({ payments }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load payments";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      billId?: string;
      amount?: number | string;
      method?: string;
      reference?: string;
    };
    const result = await recordBillPayment({
      companyId: auth.session.companyId,
      userId: auth.session.userId,
      billId: body.billId || "",
      amount: Number(body.amount),
      method: body.method || "",
      reference: body.reference,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof Error ? error.message : "Failed to record payment";
    return NextResponse.json({ error: message }, { status });
  }
}
