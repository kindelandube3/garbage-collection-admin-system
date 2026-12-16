import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { ValidationError } from "@/services/areaService";
import { runMonthlyBillRun } from "@/services/billingService";

export async function POST(request: NextRequest) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      billingMonth?: string;
      dueDate?: string;
    };
    const result = await runMonthlyBillRun({
      companyId: auth.session.companyId,
      userId: auth.session.userId,
      billingMonth: body.billingMonth || "",
      dueDate: body.dueDate || "",
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof Error ? error.message : "Failed to run monthly bills";
    return NextResponse.json({ error: message }, { status });
  }
}
