import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/requireApiSession";
import { ValidationError } from "@/services/areaService";
import { getCustomerStatement } from "@/services/customerService";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession(request, ["admin", "finance"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const statement = await getCustomerStatement(auth.session.companyId, id);
    return NextResponse.json(statement, { status: 200 });
  } catch (error) {
    const status = error instanceof ValidationError ? 404 : 500;
    const message =
      error instanceof Error ? error.message : "Failed to load statement";
    return NextResponse.json({ error: message }, { status });
  }
}
